import { normalizeEntity, numberAttr } from "./entity";
import { localize } from "./i18n";
import type { HomeAssistant, LovelaceActionConfig, LovelaceActionName, LovelaceActionTrigger, NormalizedEntity, YeelightCardConfig } from "./types";

const TOGGLE_DOMAINS = new Set(["light", "switch", "fan", "group"]);
const SAFE_URL_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

export function fireMoreInfo(host: HTMLElement, entityId: string): void {
  host.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
}

export function resolvedActionName(config: YeelightCardConfig | undefined, trigger: LovelaceActionTrigger): LovelaceActionName {
  if (!config) {
    return "none";
  }
  const actionConfig = actionFor(config, trigger);
  return actionConfig?.action ?? (trigger === "tap" || trigger === "icon_tap" ? "more-info" : "none");
}

export async function runLovelaceAction(host: HTMLElement, hass: HomeAssistant | undefined, config: YeelightCardConfig, entity: NormalizedEntity, trigger: LovelaceActionTrigger): Promise<void> {
  const actionConfig = actionFor(config, trigger);
  const action = resolvedActionName(config, trigger);
  if (action === "none") {
    return;
  }
  if (actionConfig?.confirmation && !confirmAction(hass, actionConfig)) {
    return;
  }
  if (action === "more-info") {
    fireMoreInfo(host, entity.entityId);
    return;
  }
  if (action === "toggle") {
    await toggleEntity(hass, entity.entityId);
    return;
  }
  if (action === "call-service") {
    if (!actionConfig) {
      throw new Error(localize(hass, "error.call_service_config"));
    }
    await callConfiguredService(hass, actionConfig);
    return;
  }
  if (action === "perform-action") {
    // HA ≥ 2024.7 可视化编辑器 ui_action 选择器输出的动作格式：perform_action + target + data。
    if (!actionConfig?.perform_action) {
      throw new Error(localize(hass, "error.perform_action_format"));
    }
    await callConfiguredService(hass, { service: actionConfig.perform_action, service_data: actionConfig.data, target: actionConfig.target });
    return;
  }
  if (action === "navigate" && actionConfig?.navigation_path) {
    if (typeof window.navigate === "function") {
      window.navigate(actionConfig.navigation_path, { replace: actionConfig.navigation_replace_path });
      return;
    }
    history.pushState(null, "", actionConfig.navigation_path);
    window.dispatchEvent(new CustomEvent("location-changed"));
    return;
  }
  if (action === "url" && actionConfig?.url_path) {
    const safeUrl = validateSafeUrl(hass, actionConfig.url_path);
    window.open(safeUrl, "_blank", "noopener,noreferrer");
  }
}

export async function executeDomainAction(hass: HomeAssistant | undefined, entityId: string, action: string, value?: string | number | number[]): Promise<void> {
  const entity = ensureWritable(hass, entityId);
  switch (action) {
    case "turn_on":
    case "turn_off": {
      assertDomain(hass, entity, ["light", "switch", "fan", "group"]);
      const serviceDomain = entity.domain === "group" ? "homeassistant" : entity.domain;
      return call(hass, serviceDomain, action, entity.entityId);
    }
    case "brightness": {
      assertDomain(hass, entity, ["light"]);
      const pct = finiteNumber(hass, value);
      return call(hass, "light", "turn_on", entity.entityId, { brightness_pct: Math.min(100, Math.max(0, Math.round(pct))) });
    }
    case "color_temp": {
      assertDomain(hass, entity, ["light"]);
      const kelvin = Math.round(finiteNumber(hass, value));
      if (kelvin <= 0) {
        throw new Error(localize(hass, "error.invalid_value"));
      }
      return call(hass, "light", "turn_on", entity.entityId, { color_temp_kelvin: kelvin });
    }
    case "rgb_color": {
      assertDomain(hass, entity, ["light"]);
      const rgb = parseRgbColor(hass, value);
      return call(hass, "light", "turn_on", entity.entityId, { rgb_color: rgb });
    }
    case "effect": {
      assertDomain(hass, entity, ["light"]);
      const effect = String(value ?? "").trim();
      if (!effect) {
        return;
      }
      return call(hass, "light", "turn_on", entity.entityId, { effect });
    }
    case "open":
      assertDomain(hass, entity, ["cover"]);
      return call(hass, "cover", "open_cover", entity.entityId);
    case "close":
      assertDomain(hass, entity, ["cover"]);
      return call(hass, "cover", "close_cover", entity.entityId);
    case "temperature": {
      assertDomain(hass, entity, ["climate"]);
      return call(hass, "climate", "set_temperature", entity.entityId, { temperature: finiteNumber(hass, value) });
    }
    case "hvac_mode":
      assertDomain(hass, entity, ["climate"]);
      return call(hass, "climate", "set_hvac_mode", entity.entityId, { hvac_mode: String(value) });
    case "fan_mode":
      assertDomain(hass, entity, ["climate"]);
      return call(hass, "climate", "set_fan_mode", entity.entityId, { fan_mode: String(value) });
    case "percentage": {
      assertDomain(hass, entity, ["fan"]);
      const pct = finiteNumber(hass, value);
      return call(hass, "fan", "set_percentage", entity.entityId, { percentage: Math.min(100, Math.max(0, Math.round(pct))) });
    }
    case "press":
      assertDomain(hass, entity, ["button"]);
      return call(hass, "button", "press", entity.entityId);
    case "option": {
      assertDomain(hass, entity, ["select"]);
      const option = String(value ?? "").trim();
      if (!option) {
        return;
      }
      return call(hass, "select", "select_option", entity.entityId, { option });
    }
    case "scene":
      assertDomain(hass, entity, ["scene"]);
      return call(hass, "scene", "turn_on", entity.entityId);
    case "number": {
      assertDomain(hass, entity, ["number"]);
      return call(hass, "number", "set_value", entity.entityId, { value: clampNumber(hass, entity, finiteNumber(hass, value)) });
    }
    default:
      throw new Error(localize(hass, "error.unsupported_action", { action }));
  }
}

async function toggleEntity(hass: HomeAssistant | undefined, entityId: string): Promise<void> {
  const entity = ensureWritable(hass, entityId);
  if (!TOGGLE_DOMAINS.has(entity.domain)) {
    throw new Error(localize(hass, "error.toggle_unsupported", { domain: entity.domain }));
  }
  if (entity.domain === "group") {
    return call(hass, "homeassistant", "toggle", entity.entityId);
  }
  return call(hass, entity.domain, entity.state === "on" ? "turn_off" : "turn_on", entity.entityId);
}

function actionFor(config: YeelightCardConfig, trigger: LovelaceActionTrigger): LovelaceActionConfig | undefined {
  if (trigger === "tap") return config.tap_action;
  if (trigger === "icon_tap") return config.icon_tap_action;
  if (trigger === "icon_hold") return config.icon_hold_action;
  if (trigger === "icon_double_tap") return config.icon_double_tap_action;
  return trigger === "hold" ? config.hold_action : config.double_tap_action;
}

function confirmAction(hass: HomeAssistant | undefined, actionConfig: LovelaceActionConfig): boolean {
  const fallback = localize(hass, "action.confirm_default");
  const text = typeof actionConfig.confirmation === "object" ? actionConfig.confirmation.text : fallback;
  return window.confirm(text || fallback);
}

function validateSafeUrl(hass: HomeAssistant | undefined, raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error(localize(hass, "error.invalid_url"));
  }
  // 允许安全的站内相对路径（排除协议相对 //host）
  if ((trimmed.startsWith("/") && !trimmed.startsWith("//")) || trimmed.startsWith("./") || trimmed.startsWith("../")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (SAFE_URL_PROTOCOLS.has(parsed.protocol)) {
      return trimmed;
    }
  } catch {
    // fall through
  }
  throw new Error(localize(hass, "error.invalid_url"));
}

async function callConfiguredService(hass: HomeAssistant | undefined, actionConfig: LovelaceActionConfig): Promise<void> {
  if (!hass || hass.connected === false) {
    throw new Error(localize(hass, "error.not_connected"));
  }
  const [domain, service] = String(actionConfig.service ?? "").split(".");
  if (!domain || !service) {
    throw new Error(localize(hass, "error.call_service_format"));
  }
  // 对齐 HA 原生 hass.callService(domain, service, serviceData, target) 4 参数签名。
  const data = record(actionConfig.service_data);
  const target = record(actionConfig.target);
  if (Object.keys(target).length > 0) {
    await hass.callService(domain, service, data, target);
  } else {
    await hass.callService(domain, service, data);
  }
}

function ensureWritable(hass: HomeAssistant | undefined, entityId: string): NormalizedEntity {
  if (!hass || hass.connected === false) {
    throw new Error(localize(hass, "error.not_connected"));
  }
  const entity = normalizeEntity(hass, entityId);
  if (!entity || !entity.available || entity.readOnly) {
    throw new Error(localize(hass, "error.entity_unavailable"));
  }
  return entity;
}

function assertDomain(hass: HomeAssistant | undefined, entity: NormalizedEntity, allowed: string[]): void {
  if (!allowed.includes(entity.domain)) {
    throw new Error(localize(hass, "error.action_not_allowed", { entity: entity.entityId }));
  }
}

async function call(hass: HomeAssistant | undefined, domain: string, service: string, entityId: string, data: Record<string, unknown> = {}): Promise<void> {
  await hass?.callService(domain, service, { entity_id: entityId, ...data });
}

function finiteNumber(hass: HomeAssistant | undefined, value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new Error(localize(hass, "error.invalid_value"));
  }
  return num;
}

function parseRgbColor(hass: HomeAssistant | undefined, value: unknown): [number, number, number] {
  if (Array.isArray(value) && value.length === 3 && value.every((n) => typeof n === "number" && Number.isFinite(n))) {
    return [clampByte(value[0]), clampByte(value[1]), clampByte(value[2])];
  }
  if (typeof value === "string") {
    const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value.trim());
    if (match) {
      return [parseInt(match[1], 16), parseInt(match[2], 16), parseInt(match[3], 16)];
    }
  }
  throw new Error(localize(hass, "error.invalid_value"));
}

function clampByte(n: number): number {
  return Math.min(255, Math.max(0, Math.round(n)));
}

function clampNumber(hass: HomeAssistant | undefined, entity: NormalizedEntity, value: number): number {
  if (!Number.isFinite(value)) {
    throw new Error(localize(hass, "error.invalid_value"));
  }
  const min = numberAttr(entity.attributes, "min") ?? Number.NEGATIVE_INFINITY;
  const max = numberAttr(entity.attributes, "max") ?? Number.POSITIVE_INFINITY;
  const rawStep = numberAttr(entity.attributes, "step");
  const step = rawStep !== undefined && rawStep > 0 ? rawStep : 1;
  const base = Number.isFinite(min) ? min : 0;
  const snapped = base + Math.round((value - base) / step) * step;
  const clamped = Math.min(max, Math.max(min, snapped));
  const decimals = stepDecimals(step);
  return Number(clamped.toFixed(decimals));
}

function stepDecimals(step: number): number {
  const text = String(step);
  if (text.includes("e-")) {
    const exp = Number(text.split("e-")[1]);
    return Number.isFinite(exp) ? Math.min(8, exp) : 0;
  }
  const dot = text.indexOf(".");
  return dot >= 0 ? Math.min(8, text.length - dot - 1) : 0;
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}
