import type { HomeAssistant } from "./types";

const YEELIGHT_PRO_PLATFORMS = new Set(["yeelight_pro", "lucore_gateway"]);

export type EntityCategory = "config" | "diagnostic";

export type EntityRegistryEntry = {
  entity_id?: string;
  platform?: string | null;
  device_id?: string | null;
  entity_category?: string | null;
  device_class?: string | null;
  area_id?: string | null;
  original_name?: string | null;
  hidden_by?: string | null;
  hidden?: boolean;
  disabled_by?: string | null;
  unique_id?: string;
};

export type DeviceRegistryEntry = {
  id?: string;
  identifiers?: unknown;
  name?: string | null;
  name_by_user?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  model_id?: string | null;
  sw_version?: string | null;
  hw_version?: string | null;
  area_id?: string | null;
};

export type AreaRegistryEntry = {
  area_id?: string;
  name?: string;
  aliases?: string[];
};

export type RegistryIndex = {
  status: "ready" | "unavailable";
  entitySources: Map<string, "yeelight_pro" | "other">;
  /** HA 实体注册表里带 device_id 的全部实体（不区分平台），设备卡据此聚合同设备能力。 */
  entityDeviceIds: Map<string, string>;
  entityCategories: Map<string, EntityCategory>;
  entityAreaIds: Map<string, string>;
  hiddenEntities: Set<string>;
  devices: Map<string, DeviceRegistryEntry>;
  areas: Map<string, string>;
};

type RegistrySource = object;
type CacheEntry = { promise: Promise<RegistryIndex>; expires: number; resolved?: RegistryIndex };

// 以 hass.connection 为键：HA 每次状态更新都会生成新的 hass 快照对象，
// 若以 hass 对象为键，缓存永远不命中，每张卡每次状态变化都会重发注册表请求。
// 正常结果缓存 10 分钟；失败时仅短退避 15 秒，避免网络抖动后长期锁死。
const cache = new WeakMap<RegistrySource, CacheEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000;
const FAILURE_TTL_MS = 15 * 1000;

export function peekRegistryIndex(hass: HomeAssistant | undefined): RegistryIndex | undefined {
  if (!hass) {
    return undefined;
  }
  const live = buildIndexFromHassCaches(hass);
  if (live) {
    return live;
  }
  return cache.get(cacheKey(hass))?.resolved;
}

export function loadRegistryIndex(hass: HomeAssistant | undefined): Promise<RegistryIndex> {
  if (!hass) {
    return Promise.resolve(unavailableIndex());
  }
  const live = buildIndexFromHassCaches(hass);
  if (live) {
    return Promise.resolve(live);
  }
  if (!hass.callWS) {
    return Promise.resolve(unavailableIndex());
  }
  const key = cacheKey(hass);
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) {
    return cached.promise;
  }
  const entry: CacheEntry = { promise: Promise.resolve(unavailableIndex()), expires: Infinity };
  entry.promise = loadFromHass(hass)
    .then((index) => {
      entry.resolved = index;
      entry.expires = Date.now() + (index.status === "ready" ? CACHE_TTL_MS : FAILURE_TTL_MS);
      return index;
    })
    .catch(() => {
      const fallback = unavailableIndex();
      entry.resolved = fallback;
      entry.expires = Date.now() + FAILURE_TTL_MS;
      return fallback;
    });
  cache.set(key, entry);
  return entry.promise;
}

export function isYeelightProEntity(index: RegistryIndex | undefined, entityId: string): boolean {
  return index?.status === "ready" && index.entitySources.get(entityId) === "yeelight_pro";
}

export function registryDeviceId(index: RegistryIndex | undefined, entityId: string | undefined): string | undefined {
  return entityId && index?.status === "ready" ? index.entityDeviceIds.get(entityId) : undefined;
}

export function entityCategory(index: RegistryIndex | undefined, entityId: string | undefined): EntityCategory | undefined {
  return entityId && index?.status === "ready" ? index.entityCategories.get(entityId) : undefined;
}

export function isHiddenEntity(index: RegistryIndex | undefined, entityId: string | undefined): boolean {
  return Boolean(entityId && index?.status === "ready" && index.hiddenEntities.has(entityId));
}

export function deviceForEntity(index: RegistryIndex | undefined, entityId: string | undefined): DeviceRegistryEntry | undefined {
  const deviceId = registryDeviceId(index, entityId);
  return deviceId && index?.status === "ready" ? index.devices.get(deviceId) : undefined;
}

/** 设备的「厂商 型号」描述，注册表缺失时返回 undefined，由调用方决定是否展示。 */
export function deviceModel(index: RegistryIndex | undefined, entityId: string | undefined): string | undefined {
  const device = deviceForEntity(index, entityId);
  const text = [device?.manufacturer, device?.model].filter((item): item is string => typeof item === "string" && Boolean(item.trim())).map((item) => item.trim()).join(" ");
  return text || undefined;
}

/** 区域名：优先实体自己的 area_id，其次所属设备的 area_id，再查区域注册表。 */
export function areaNameForEntity(index: RegistryIndex | undefined, entityId: string | undefined): string | undefined {
  if (!entityId || index?.status !== "ready") {
    return undefined;
  }
  const areaId = index.entityAreaIds.get(entityId) ?? deviceForEntity(index, entityId)?.area_id;
  const name = typeof areaId === "string" ? index.areas.get(areaId) : undefined;
  return name || undefined;
}

export function registryEntitiesForDevice(index: RegistryIndex | undefined, deviceId: string | undefined, options: { proOnly?: boolean } = {}): string[] {
  if (!deviceId || index?.status !== "ready") {
    return [];
  }
  const proOnly = options.proOnly !== false;
  return Array.from(index.entityDeviceIds.entries())
    .filter(([entityId, candidateDeviceId]) => candidateDeviceId === deviceId && (!proOnly || isYeelightProEntity(index, entityId)))
    .map(([entityId]) => entityId)
    .sort((left, right) => categoryRank(index.entityCategories.get(left)) - categoryRank(index.entityCategories.get(right)) || left.localeCompare(right));
}

export function categoryRank(category: EntityCategory | undefined): number {
  if (category === "diagnostic") {
    return 2;
  }
  return category === "config" ? 1 : 0;
}

/** 优先读取 HA 前端已在 hass.entities / hass.devices / hass.areas 暴露的实时缓存（普通成员可用、零 WS 往返）。 */
function buildIndexFromHassCaches(hass: HomeAssistant): RegistryIndex | undefined {
  if (!hass.entities || typeof hass.entities !== "object") {
    return undefined;
  }
  const entityEntries = Object.entries(hass.entities);
  if (!entityEntries.length) {
    return undefined;
  }
  const entities: EntityRegistryEntry[] = entityEntries.map(([key, value]) => ({
    entity_id: typeof value?.entity_id === "string" ? value.entity_id : key,
    platform: typeof value?.platform === "string" ? value.platform : null,
    device_id: typeof value?.device_id === "string" ? value.device_id : null,
    entity_category: typeof value?.entity_category === "string" ? value.entity_category : null,
    area_id: typeof value?.area_id === "string" ? value.area_id : null,
    hidden_by: typeof value?.hidden_by === "string" ? value.hidden_by : null,
    hidden: value?.hidden === true
  }));
  const devices: DeviceRegistryEntry[] = hass.devices && typeof hass.devices === "object"
    ? Object.entries(hass.devices).map(([key, value]) => ({ ...(value as DeviceRegistryEntry), id: typeof value?.id === "string" ? value.id : key }))
    : [];
  const areas: AreaRegistryEntry[] = hass.areas && typeof hass.areas === "object"
    ? Object.entries(hass.areas).map(([key, value]) => ({
        area_id: typeof value?.area_id === "string" ? value.area_id : key,
        name: typeof value?.name === "string" ? value.name : ""
      }))
    : [];
  return buildRegistryIndex(entities, devices, areas);
}

async function loadFromHass(hass: HomeAssistant): Promise<RegistryIndex> {
  const [entities, devices, areas] = await Promise.all([
    loadEntityRegistry(hass),
    loadSingleRegistryList<DeviceRegistryEntry>(hass, "config/device_registry/list").catch(() => []),
    loadSingleRegistryList<AreaRegistryEntry>(hass, "config/area_registry/list").catch(() => [])
  ]);
  return buildRegistryIndex(entities, devices, areas);
}

function buildRegistryIndex(entities: EntityRegistryEntry[], devices: DeviceRegistryEntry[], areas: AreaRegistryEntry[]): RegistryIndex {
  const yeelightDeviceIds = new Set(devices.filter(isYeelightProDevice).map((device) => device.id).filter((id): id is string => Boolean(id)));
  const entitySources = new Map<string, "yeelight_pro" | "other">();
  const entityDeviceIds = new Map<string, string>();
  const entityCategories = new Map<string, EntityCategory>();
  const entityAreaIds = new Map<string, string>();
  const hiddenEntities = new Set<string>();
  for (const entity of entities) {
    const entityId = typeof entity.entity_id === "string" ? entity.entity_id : "";
    if (!entityId) {
      continue;
    }
    if (typeof entity.device_id === "string" && entity.device_id) {
      entityDeviceIds.set(entityId, entity.device_id);
    }
    if (entity.entity_category === "config" || entity.entity_category === "diagnostic") {
      entityCategories.set(entityId, entity.entity_category);
    }
    if (typeof entity.area_id === "string" && entity.area_id) {
      entityAreaIds.set(entityId, entity.area_id);
    }
    if ((typeof entity.hidden_by === "string" && entity.hidden_by) || entity.hidden === true) {
      hiddenEntities.add(entityId);
    }
    entitySources.set(entityId, isYeelightProPlatform(entity.platform) || (typeof entity.device_id === "string" && yeelightDeviceIds.has(entity.device_id)) ? "yeelight_pro" : "other");
  }
  return {
    status: "ready",
    entitySources,
    entityDeviceIds,
    entityCategories,
    entityAreaIds,
    hiddenEntities,
    devices: new Map(devices.map((device) => [device.id ?? "", device])),
    areas: new Map(areas.map((area) => [area.area_id ?? "", area.name ?? ""]))
  };
}

/** 优先调用标准命令 config/entity_registry/list；非管理员无权限时回落到 config/entity_registry/list_for_display。 */
async function loadEntityRegistry(hass: HomeAssistant): Promise<EntityRegistryEntry[]> {
  try {
    const full = await hass.callWS?.({ type: "config/entity_registry/list" });
    return normalizeRegistryList<EntityRegistryEntry>(full);
  } catch {
    const display = await hass.callWS?.({ type: "config/entity_registry/list_for_display" });
    return normalizeDisplayEntities(display);
  }
}

async function loadSingleRegistryList<T>(hass: HomeAssistant, type: string): Promise<T[]> {
  return normalizeRegistryList<T>(await hass.callWS?.({ type }));
}

function normalizeDisplayEntities(value: unknown): EntityRegistryEntry[] {
  if (Array.isArray(value)) {
    return value as EntityRegistryEntry[];
  }
  if (!value || typeof value !== "object") {
    return [];
  }
  const payload = value as { entities?: unknown; entity_categories?: Record<string, string> };
  if (!Array.isArray(payload.entities)) {
    return [];
  }
  const categories = payload.entity_categories ?? {};
  return payload.entities
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => {
      const rawCategory = item.entity_category ?? (item.ec !== undefined ? categories[String(item.ec)] ?? (item.ec === 0 ? "config" : item.ec === 1 ? "diagnostic" : undefined) : undefined);
      return {
        entity_id: typeof item.entity_id === "string" ? item.entity_id : typeof item.ei === "string" ? item.ei : undefined,
        platform: typeof item.platform === "string" ? item.platform : typeof item.pl === "string" ? item.pl : null,
        device_id: typeof item.device_id === "string" ? item.device_id : typeof item.di === "string" ? item.di : null,
        area_id: typeof item.area_id === "string" ? item.area_id : typeof item.ai === "string" ? item.ai : null,
        entity_category: typeof rawCategory === "string" ? rawCategory : null,
        hidden_by: typeof item.hidden_by === "string" ? item.hidden_by : null,
        hidden: item.hidden === true || item.hb === true
      };
    });
}

function normalizeRegistryList<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function cacheKey(hass: HomeAssistant): RegistrySource {
  return hass.connection ?? hass;
}

export function isYeelightProDevice(device: DeviceRegistryEntry): boolean {
  return normalizeIdentifiers(device.identifiers).some(([domain]) => isYeelightProPlatform(domain));
}

/** 兼容设备注册表两种 identifiers 格式：旧版 [domain, id] 元组，新版 {domain: id} 对象。 */
export function normalizeIdentifiers(value: unknown): Array<[string, string]> {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((item) => {
      if (Array.isArray(item) && typeof item[0] === "string" && typeof item[1] === "string") {
        return [item[0], item[1]] as [string, string];
      }
      if (item && typeof item === "object" && !Array.isArray(item)) {
        const entries = Object.entries(item as Record<string, unknown>);
        if (entries.length && typeof entries[0][1] === "string") {
          return [entries[0][0], entries[0][1]] as [string, string];
        }
      }
      return undefined;
    })
    .filter((item): item is [string, string] => Boolean(item));
}

export function isYeelightProPlatform(value: unknown): boolean {
  return typeof value === "string" && YEELIGHT_PRO_PLATFORMS.has(value);
}

function unavailableIndex(): RegistryIndex {
  return {
    status: "unavailable",
    entitySources: new Map(),
    entityDeviceIds: new Map(),
    entityCategories: new Map(),
    entityAreaIds: new Map(),
    hiddenEntities: new Set(),
    devices: new Map(),
    areas: new Map()
  };
}
