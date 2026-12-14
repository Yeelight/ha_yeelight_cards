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
type CacheEntry = { promise: Promise<RegistryIndex>; expires: number };

// 以 hass.connection 为键：HA 每次状态更新都会生成新的 hass 快照对象，
// 若以 hass 对象为键，缓存永远不命中，每张卡每次状态变化都会重发注册表请求。
// 注册表很少变化，但新接入的设备要能在不刷新页面的情况下出现：10 分钟后下一次调用重新拉取。
const cache = new WeakMap<RegistrySource, CacheEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000;

export function loadRegistryIndex(hass: HomeAssistant | undefined): Promise<RegistryIndex> {
  if (!hass?.callWS) {
    return Promise.resolve(unavailableIndex());
  }
  const key = cacheKey(hass);
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) {
    return cached.promise;
  }
  const entry: CacheEntry = { promise: Promise.resolve(unavailableIndex()), expires: Infinity };
  entry.promise = loadFromHass(hass)
    .catch(() => unavailableIndex())
    .then((index) => {
      entry.expires = Date.now() + CACHE_TTL_MS;
      return index;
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

async function loadFromHass(hass: HomeAssistant): Promise<RegistryIndex> {
  const [entities, devices, areas] = await Promise.all([
    loadRegistryList<EntityRegistryEntry>(hass, "entity_registry/list", "config/entity_registry/list"),
    loadRegistryList<DeviceRegistryEntry>(hass, "device_registry/list", "config/device_registry/list").catch(() => []),
    loadRegistryList<AreaRegistryEntry>(hass, "config/area_registry/list", "area_registry/list").catch(() => [])
  ]);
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
    if (typeof entity.hidden_by === "string" && entity.hidden_by) {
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

async function loadRegistryList<T>(hass: HomeAssistant, primaryType: string, fallbackType: string): Promise<T[]> {
  try {
    return normalizeRegistryList<T>(await hass.callWS?.({ type: primaryType }));
  } catch (error) {
    return normalizeRegistryList<T>(await hass.callWS?.({ type: fallbackType }));
  }
}

function normalizeRegistryList<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function cacheKey(hass: HomeAssistant): RegistrySource {
  return hass.connection ?? hass;
}

function isYeelightProDevice(device: DeviceRegistryEntry): boolean {
  return normalizeIdentifiers(device.identifiers).some(([domain]) => isYeelightProPlatform(domain));
}

/** 兼容设备注册表两种 identifiers 格式：旧版 [domain, id] 元组，新版 {domain: id} 对象。 */
function normalizeIdentifiers(value: unknown): Array<[string, string]> {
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

function isYeelightProPlatform(value: unknown): boolean {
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
