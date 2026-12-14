import type { HassEntity, HomeAssistant, NormalizedEntity } from "./types";
import { localize, stateText } from "./i18n";
import { deviceForEntity, isYeelightProDevice, isYeelightProEntity, isYeelightProPlatform, normalizeIdentifiers, peekRegistryIndex } from "./registry";

const READ_ONLY_DOMAINS = new Set(["sensor", "binary_sensor", "event"]);
const ACTION_DOMAINS = new Set(["button", "scene"]);
const YEELIGHT_KEYWORD_RE = /yeelight|易来|yeelink|lucore/i;
const YEELIGHT_PLATFORMS = new Set(["yeelight_pro", "lucore_gateway", "yeelight"]);

export function domainOf(entityId: string): string {
  return entityId.split(".", 1)[0] ?? "";
}

export function normalizeEntity(hass: HomeAssistant | undefined, entityId: string | undefined): NormalizedEntity | undefined {
  if (!hass || !entityId) {
    return undefined;
  }
  const stateObj = hass.states?.[entityId];
  if (!stateObj) {
    return undefined;
  }
  const domain = domainOf(entityId);
  const rawFriendly = typeof stateObj.attributes?.friendly_name === "string" ? stateObj.attributes.friendly_name.trim() : "";
  const hasFriendlyName = Boolean(rawFriendly && rawFriendly !== entityId);
  return {
    entityId,
    domain,
    state: stateObj.state,
    name: rawFriendly || entityId,
    hasFriendlyName,
    icon: iconFor(stateObj, domain),
    available: hass.connected !== false && stateObj.state !== "unavailable" && (stateObj.state !== "unknown" || ACTION_DOMAINS.has(domain)),
    readOnly: READ_ONLY_DOMAINS.has(domain),
    attributes: stateObj.attributes ?? {},
    lastChanged: stateObj.last_changed,
    lastUpdated: stateObj.last_updated,
    unit: stringAttr(stateObj.attributes, "unit_of_measurement"),
    deviceClass: stringAttr(stateObj.attributes, "device_class"),
    stateClass: stringAttr(stateObj.attributes, "state_class")
  };
}

export function findEntity(hass: HomeAssistant | undefined, domains: string[]): string | undefined {
  if (!hass?.states) {
    return undefined;
  }
  return Object.keys(hass.states)
    .filter((entityId) => domains.includes(domainOf(entityId)))
    .sort((left, right) => entityRank(hass.states[right], hass) - entityRank(hass.states[left], hass) || left.localeCompare(right))
    .at(0);
}

export function isYeelightLike(entity: NormalizedEntity | undefined, hass?: HomeAssistant): boolean {
  if (!entity) {
    return false;
  }
  if (hass && matchesRegistryMetadata(hass, entity.entityId)) {
    return true;
  }
  const haystack = `${entity.entityId} ${entity.name} ${String(entity.attributes.manufacturer ?? "")} ${String(entity.attributes.model ?? "")}`;
  return YEELIGHT_KEYWORD_RE.test(haystack);
}

export function isYeelightCandidate(stateObj: HassEntity | undefined, hass?: HomeAssistant): boolean {
  if (!stateObj) {
    return false;
  }
  if (hass && matchesRegistryMetadata(hass, stateObj.entity_id)) {
    return true;
  }
  const attrs = stateObj.attributes ?? {};
  const haystack = `${stateObj.entity_id} ${String(attrs.friendly_name ?? "")} ${String(attrs.manufacturer ?? "")} ${String(attrs.model ?? "")} ${String(attrs.device_class ?? "")}`;
  return YEELIGHT_KEYWORD_RE.test(haystack);
}

function matchesRegistryMetadata(hass: HomeAssistant, entityId: string): boolean {
  const liveEntity = hass.entities?.[entityId];
  if (liveEntity) {
    if (typeof liveEntity.platform === "string" && (YEELIGHT_PLATFORMS.has(liveEntity.platform) || isYeelightProPlatform(liveEntity.platform))) {
      return true;
    }
    const deviceId = typeof liveEntity.device_id === "string" ? liveEntity.device_id : "";
    const liveDevice = deviceId ? hass.devices?.[deviceId] : undefined;
    if (liveDevice && matchesDeviceRecord(liveDevice)) {
      return true;
    }
  }
  const cachedIndex = peekRegistryIndex(hass);
  if (cachedIndex?.status === "ready") {
    if (isYeelightProEntity(cachedIndex, entityId)) {
      return true;
    }
    const device = deviceForEntity(cachedIndex, entityId);
    if (device && (isYeelightProDevice(device) || matchesDeviceRecord(device))) {
      return true;
    }
  }
  return false;
}

function matchesDeviceRecord(device: Record<string, unknown>): boolean {
  const text = `${String(device.manufacturer ?? "")} ${String(device.model ?? "")} ${String(device.name ?? "")}`;
  if (YEELIGHT_KEYWORD_RE.test(text)) {
    return true;
  }
  return normalizeIdentifiers(device.identifiers).some(([domain]) => YEELIGHT_PLATFORMS.has(domain));
}

export function stateLabel(entity: NormalizedEntity, hass?: HomeAssistant): string {
  if (ACTION_DOMAINS.has(entity.domain) && entity.state === "unknown") {
    return localize(hass, "state.action");
  }
  // 优先交给 HA 自己格式化：按 locale 与 device_class 处理单位间距、时长、温度等（如 "21.5 °C"）。
  const stateObj = hass?.states?.[entity.entityId];
  if (stateObj && hass.formatEntityState && entity.state !== "unavailable" && entity.state !== "unknown") {
    return hass.formatEntityState(stateObj);
  }
  const unit = stringAttr(entity.attributes, "unit_of_measurement");
  if (unit) {
    return `${entity.state} ${unit}`;
  }
  return stateText(hass, entity.state);
}

export function numberAttr(attrs: Record<string, unknown>, key: string): number | undefined {
  const value = attrs[key];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function stringArrayAttr(attrs: Record<string, unknown>, key: string): string[] {
  const value = attrs[key];
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function entityRank(stateObj: HassEntity, hass?: HomeAssistant): number {
  const available = stateObj.state !== "unavailable" && stateObj.state !== "unknown" ? 10 : 0;
  const preferred = isYeelightCandidate(stateObj, hass) ? 1 : 0;
  return available + preferred;
}

// HA 原生 device_class → 图标；与 HA domainIcon 的常用子集保持一致，registry/attributes 里有 device_class 就不再落到通用图标。
const DEVICE_CLASS_ICONS: Record<string, string> = {
  temperature: "mdi:thermometer",
  humidity: "mdi:water-percent",
  illuminance: "mdi:brightness-5",
  power: "mdi:flash",
  energy: "mdi:lightning-bolt",
  voltage: "mdi:sine-wave",
  current: "mdi:current-ac",
  battery: "mdi:battery",
  signal_strength: "mdi:wifi",
  timestamp: "mdi:clock-outline",
  duration: "mdi:timer-outline",
  pressure: "mdi:gauge",
  carbon_dioxide: "mdi:molecule-co2",
  carbon_monoxide: "mdi:molecule-co",
  pm25: "mdi:blur",
  pm10: "mdi:blur",
  gas: "mdi:meter-gas",
  weight: "mdi:weight-kilogram",
  distance: "mdi:arrow-expand-horizontal",
  door: "mdi:door-open",
  window: "mdi:window-open",
  lock: "mdi:lock",
  motion: "mdi:motion-sensor",
  occupancy: "mdi:home-outline",
  presence: "mdi:account",
  smoke: "mdi:smoke-detector",
  connectivity: "mdi:connection",
  plug: "mdi:power-plug",
  update: "mdi:package-up",
  moisture: "mdi:water"
};

function iconFor(stateObj: HassEntity, domain: string): string {
  if (typeof stateObj.attributes?.icon === "string" && stateObj.attributes.icon) {
    return stateObj.attributes.icon;
  }
  const deviceClass = stringAttr(stateObj.attributes ?? {}, "device_class");
  if (deviceClass && DEVICE_CLASS_ICONS[deviceClass]) {
    return DEVICE_CLASS_ICONS[deviceClass];
  }
  return (
    {
      light: "mdi:lightbulb",
      group: "mdi:lightbulb-group",
      switch: "mdi:toggle-switch",
      cover: "mdi:curtains",
      climate: "mdi:thermostat",
      fan: "mdi:fan",
      sensor: "mdi:gauge",
      binary_sensor: "mdi:checkbox-marked-circle-outline",
      event: "mdi:calendar-alert",
      scene: "mdi:movie-open-play",
      button: "mdi:button-pointer",
      select: "mdi:form-dropdown",
      number: "mdi:numeric"
    }[domain] ?? "mdi:devices"
  );
}

function stringAttr(attrs: Record<string, unknown>, key: string): string | undefined {
  const value = attrs[key];
  return typeof value === "string" && value ? value : undefined;
}
