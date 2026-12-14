import { describe, expect, it, vi } from "vitest";
import {
  areaNameForEntity,
  deviceModel,
  entityCategory,
  isHiddenEntity,
  isYeelightProEntity,
  loadRegistryIndex,
  registryDeviceId,
  registryEntitiesForDevice,
  categoryRank
} from "../src/registry";
import { hass, registryFixture, type RegistryFixture } from "./fixtures";
import type { HomeAssistant } from "../src/types";

describe("registry index", () => {
  const fixture: RegistryFixture = {
    entities: [
      { entity_id: "light.main", platform: "yeelight_pro", device_id: "lamp-1" },
      { entity_id: "light.ambient", platform: "other_platform", device_id: "lamp-1" },
      { entity_id: "sensor.lux", platform: "yeelight_pro", device_id: "lamp-1", entity_category: "diagnostic", area_id: "bedroom" },
      { entity_id: "switch.relay", platform: "yeelight_pro", device_id: "lamp-1", entity_category: "config", hidden_by: "user" },
      { entity_id: "light.plain", platform: "hue", device_id: "hue-1" },
      { entity_id: "light.legacy", platform: null, device_id: "legacy-1" }
    ],
    devices: [
      { id: "lamp-1", manufacturer: "Yeelight", model: "Mesh Bulb", area_id: "living", identifiers: [["other", "x"]] },
      { id: "hue-1", manufacturer: "Signify", model: "Hue", identifiers: [["hue", "y"]] },
      { id: "legacy-1", manufacturer: "Yeelight", model: " legacy", identifiers: [{ yeelight_pro: "abc" }] }
    ],
    areas: [{ area_id: "bedroom", name: "卧室" }, { area_id: "living", name: "客厅" }]
  };

  it("marks yeelight_pro entities by platform or by device identifiers", async () => {
    const index = await loadRegistryIndex(hass({}, [], fixture));
    expect(isYeelightProEntity(index, "light.main")).toBe(true);
    expect(isYeelightProEntity(index, "light.legacy")).toBe(true);
    expect(isYeelightProEntity(index, "light.ambient")).toBe(false);
    expect(isYeelightProEntity(index, "light.plain")).toBe(false);
    expect(isYeelightProEntity(index, "light.missing")).toBe(false);
    expect(isYeelightProEntity(undefined, "light.main")).toBe(false);
  });

  it("exposes entity category, hidden flag, device model and area names", async () => {
    const index = await loadRegistryIndex(hass({}, [], fixture));
    expect(entityCategory(index, "sensor.lux")).toBe("diagnostic");
    expect(entityCategory(index, "switch.relay")).toBe("config");
    expect(entityCategory(index, "light.main")).toBeUndefined();
    expect(isHiddenEntity(index, "switch.relay")).toBe(true);
    expect(isHiddenEntity(index, "light.main")).toBe(false);
    expect(deviceModel(index, "light.main")).toBe("Yeelight Mesh Bulb");
    expect(deviceModel(index, "light.legacy")).toBe("Yeelight legacy");
    expect(deviceModel(index, "light.unknown")).toBeUndefined();
    // 实体自己的区域优先，其次设备区域
    expect(areaNameForEntity(index, "sensor.lux")).toBe("卧室");
    expect(areaNameForEntity(index, "light.main")).toBe("客厅");
    expect(areaNameForEntity(index, "light.plain")).toBeUndefined();
  });

  it("lists device entities with main capabilities first and diagnostics last", async () => {
    const index = await loadRegistryIndex(hass({}, [], fixture));
    expect(registryDeviceId(index, "light.main")).toBe("lamp-1");
    expect(registryEntitiesForDevice(index, "lamp-1")).toEqual(["light.main", "switch.relay", "sensor.lux"]);
    expect(registryEntitiesForDevice(index, "lamp-1", { proOnly: false })).toEqual(["light.ambient", "light.main", "switch.relay", "sensor.lux"]);
    expect(registryEntitiesForDevice(index, undefined)).toEqual([]);
    expect(categoryRank(undefined)).toBeLessThan(categoryRank("config"));
    expect(categoryRank("config")).toBeLessThan(categoryRank("diagnostic"));
  });

  it("caches per connection across hass snapshots and refreshes after the TTL", async () => {
    vi.useFakeTimers();
    try {
      const connection = {};
      const ha = hass({}, [], fixture) as HomeAssistant & { connection?: object; callWS: (message: Record<string, unknown>) => Promise<unknown> };
      ha.connection = connection;
      const calls: string[] = [];
      const originalCallWS = ha.callWS.bind(ha);
      ha.callWS = ((message: Record<string, unknown>) => {
        calls.push(String(message.type));
        return originalCallWS(message);
      }) as typeof ha.callWS;
      const snapshot = () => ({ ...ha, callWS: ha.callWS, connection });

      await loadRegistryIndex(snapshot());
      await loadRegistryIndex(snapshot());
      expect(calls.filter((type) => type === "config/entity_registry/list")).toHaveLength(1);

      vi.setSystemTime(Date.now() + 11 * 60 * 1000);
      await loadRegistryIndex(snapshot());
      expect(calls.filter((type) => type === "config/entity_registry/list")).toHaveLength(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("degrades to an unavailable index when registries cannot be loaded", async () => {
    const ha = hass({}, [], registryFixture([]));
    ha.callWS = async () => {
      throw new Error("no websocket");
    };
    const index = await loadRegistryIndex(ha);
    expect(index.status).toBe("unavailable");
    expect(registryEntitiesForDevice(index, "lamp-1", { proOnly: false })).toEqual([]);
    expect(await loadRegistryIndex(undefined)).toMatchObject({ status: "unavailable" });
  });
});
