import { html, svg, type TemplateResult } from "lit";
import type { HomeAssistant } from "./types";

/**
 * 实体历史：走 HA 原生 `history/history_during_period` WebSocket 接口（recorder 提供），
 * 取近 24 小时状态序列，供传感器磁贴画趋势线并给出区间最小/最大值。
 * recorder 未启用或实体无历史时接口会拒绝或返回空，这里一律降级为「不展示」，不阻塞卡片。
 */

export type HistorySeries = {
  entityId: string;
  points: number[];
  min: number;
  max: number;
  start: number;
  end: number;
};

export type HistoryResult = Map<string, HistorySeries>;

type HistoryResponseRow = { state?: unknown; last_changed?: string; last_updated?: string };

const WINDOW_MS = 24 * 60 * 60 * 1000;
const CACHE_TTL_MS = 10 * 60 * 1000;
type CacheEntry = { expires: number; promise: Promise<HistorySeries | undefined> };
// 键为 hass.connection（跨 hass 快照稳定）；无 connection 的宿主退化为 hass 对象本身。
const cache = new WeakMap<object, Map<string, CacheEntry>>();

export function historyWindow(now: number = Date.now()): { start: number; end: number } {
  return { start: now - WINDOW_MS, end: now };
}

/** 批量拉取多个实体的 24 小时序列；同一连接 10 分钟内复用缓存，并发请求共享同一个 Promise。 */
export async function loadHistorySeries(hass: HomeAssistant | undefined, entityIds: string[], now: number = Date.now()): Promise<HistoryResult> {
  const result: HistoryResult = new Map();
  if (!hass?.callWS || !entityIds.length) {
    return result;
  }
  const key = hass.connection ?? hass;
  let entries = cache.get(key);
  if (!entries) {
    entries = new Map();
    cache.set(key, entries);
  }
  const window = historyWindow(now);
  await Promise.all(
    entityIds.map(async (entityId) => {
      const cachedEntry = entries?.get(entityId);
      let promise = cachedEntry && cachedEntry.expires > now ? cachedEntry.promise : undefined;
      if (!promise) {
        promise = fetchSeries(hass, entityId, window).catch(() => undefined);
        entries?.set(entityId, { expires: now + CACHE_TTL_MS, promise });
      }
      const series = await promise;
      if (series) {
        result.set(entityId, series);
      }
    })
  );
  return result;
}

async function fetchSeries(hass: HomeAssistant, entityId: string, window: { start: number; end: number }): Promise<HistorySeries | undefined> {
  const response = await hass.callWS?.<unknown>({
    type: "history/history_during_period",
    start_time: new Date(window.start).toISOString(),
    end_time: new Date(window.end).toISOString(),
    entity_ids: [entityId],
    minimal_response: true,
    significant_changes_only: false
  });
  // WS 返回按 entity_id 分组的对象（{entity_id: HistoryStates[]}）；兼容 REST 风格的二维数组。
  const rows = Array.isArray(response) ? response[0] : response && typeof response === "object" ? (response as Record<string, unknown>)[entityId] : undefined;
  return toSeries(entityId, Array.isArray(rows) ? (rows as HistoryResponseRow[]) : [], window);
}

export function toSeries(entityId: string, rows: HistoryResponseRow[], window: { start: number; end: number }): HistorySeries | undefined {
  const points: number[] = [];
  for (const row of rows) {
    const value = Number(row.state);
    if ((typeof row.state === "string" || typeof row.state === "number") && row.state !== "unknown" && row.state !== "unavailable" && Number.isFinite(value)) {
      points.push(value);
    }
  }
  if (points.length < 2) {
    return undefined;
  }
  return { entityId, points, min: Math.min(...points), max: Math.max(...points), start: window.start, end: window.end };
}

/** 把序列映射到 viewBox 内的折线路径；全平时取中线，避免除零。 */
export function sparklinePath(points: number[], width = 100, height = 28, padding = 2): string {
  if (!points.length) {
    return "";
  }
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min;
  const stepX = points.length > 1 ? (width - padding * 2) / (points.length - 1) : 0;
  return points
    .map((value, index) => {
      const x = padding + (points.length > 1 ? index * stepX : (width - padding * 2) / 2);
      const y = span > 0 ? height - padding - ((value - min) / span) * (height - padding * 2) : height / 2;
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

export function renderSparkline(series: HistorySeries, label: string): TemplateResult {
  const line = sparklinePath(series.points);
  return html`<svg class="sparkline" viewBox="0 0 100 28" preserveAspectRatio="none" role="img" aria-label=${label}>
    ${svg`<path class="area" d=${`${line} L100 28 L0 28 Z`}></path><path class="line" d=${line}></path>`}
  </svg>`;
}

/** 趋势数值：整数不带小数，其余保留一位；避免把 21.4375 原样打到磁贴上。 */
export function formatHistoryValue(value: number): string {
  if (!Number.isFinite(value)) {
    return "";
  }
  return Number.isInteger(value) || Math.abs(value) >= 100 ? String(Math.round(value)) : String(Math.round(value * 10) / 10);
}

/** 趋势数值区间：整数不带小数，其余保留一位；避免把 21.4375 原样打到磁贴上。 */
export function historyRangeLabel(series: HistorySeries, unit?: string): string {
  return `${formatHistoryValue(series.min)} – ${formatHistoryValue(series.max)}${unit ? ` ${unit}` : ""}`;
}
