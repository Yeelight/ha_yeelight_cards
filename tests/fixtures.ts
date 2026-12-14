import type { HassEntity, HomeAssistant } from "../src/types";
import type { AreaRegistryEntry, DeviceRegistryEntry, EntityRegistryEntry } from "../src/registry";

export function entity(entity_id: string, state = "off", attributes: Record<string, unknown> = {}): HassEntity {
  return { entity_id, state, attributes: { friendly_name: entity_id, ...attributes }, last_changed: "2026-06-17T00:00:00Z" };
}

export function hass(states: Record<string, HassEntity>, calls: Array<Record<string, unknown>> = [], registry: RegistryFixture = registryFixture(Object.keys(states))): HomeAssistant {
  return {
    states,
    connected: true,
    locale: { language: "zh-Hans" },
    callService: async (domain, service, data, target) => {
      calls.push(target ? { domain, service, data, target } : { domain, service, data });
    },
    callWS: async <T = unknown>(message: Record<string, unknown>) => registryResponse<T>(registry, message)
  };
}

export type RegistryFixture = {
  entities: EntityRegistryEntry[];
  devices?: DeviceRegistryEntry[];
  areas?: AreaRegistryEntry[];
  /** history/history_during_period 的模拟数据：entity_id → 状态行列表。 */
  history?: Record<string, Array<{ state?: unknown; last_changed?: string }>>;
  /** 每条 WS 消息都会记录在这里，便于断言请求形状与次数。 */
  messages?: Array<Record<string, unknown>>;
};

export function registryFixture(entityIds: string[], platform = "yeelight_pro"): RegistryFixture {
  return {
    entities: entityIds.map((entity_id) => ({ entity_id, platform }))
  };
}

function registryResponse<T>(registry: RegistryFixture, message: Record<string, unknown>): T {
  registry.messages?.push(message);
  const type = message.type;
  if (type === "entity_registry/list" || type === "config/entity_registry/list") {
    return registry.entities as T;
  }
  if (type === "device_registry/list" || type === "config/device_registry/list") {
    return (registry.devices ?? []) as T;
  }
  if (type === "config/area_registry/list" || type === "area_registry/list") {
    return (registry.areas ?? []) as T;
  }
  if (type === "history/history_during_period") {
    const entityIds = Array.isArray(message.entity_ids) ? (message.entity_ids as string[]) : [];
    return Object.fromEntries(entityIds.map((entityId) => [entityId, registry.history?.[entityId] ?? []])) as T;
  }
  return [] as T;
}
