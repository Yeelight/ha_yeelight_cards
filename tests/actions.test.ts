import { describe, expect, it } from "vitest";
import { executeDomainAction, runLovelaceAction } from "../src/actions";
import { normalizeConfig } from "../src/config";
import { entity, hass } from "./fixtures";

describe("actions", () => {
  it("calls standard HA services", async () => {
    const calls: Array<Record<string, unknown>> = [];
    const ha = hass({ "number.timeout": entity("number.timeout", "1", { min: 0, max: 10, step: 1 }) }, calls);
    await executeDomainAction(ha, "number.timeout", "number", 4);
    expect(calls).toEqual([{ domain: "number", service: "set_value", data: { entity_id: "number.timeout", value: 4 } }]);
  });

  it("rejects unavailable write actions with localized errors", async () => {
    const zh = hass({ "switch.bad": entity("switch.bad", "unavailable") });
    await expect(executeDomainAction(zh, "switch.bad", "turn_on")).rejects.toThrow("不可用");
    const en = hass({ "switch.bad": entity("switch.bad", "unavailable") });
    en.locale = { language: "en" };
    await expect(executeDomainAction(en, "switch.bad", "turn_on")).rejects.toThrow("not available");
  });

  it("maps Yeelight light experience controls to light.turn_on", async () => {
    const calls: Array<Record<string, unknown>> = [];
    const ha = hass({ "light.main": entity("light.main", "on") }, calls);
    await executeDomainAction(ha, "light.main", "brightness", 64);
    await executeDomainAction(ha, "light.main", "effect", "Movie");
    expect(calls).toEqual([
      { domain: "light", service: "turn_on", data: { entity_id: "light.main", brightness_pct: 64 } },
      { domain: "light", service: "turn_on", data: { entity_id: "light.main", effect: "Movie" } }
    ]);
  });

  it("uses icon_tap_action independently from surface tap_action", async () => {
    const calls: Array<Record<string, unknown>> = [];
    const ha = hass({ "light.main": entity("light.main", "on") }, calls);
    const host = document.createElement("div");
    const moreInfo: unknown[] = [];
    host.addEventListener("hass-more-info", (event) => moreInfo.push((event as CustomEvent).detail));

    await runLovelaceAction(
      host,
      ha,
      normalizeConfig({
        type: "custom:yeelight-light-card",
        entity: "light.main",
        tap_action: { action: "toggle" },
        icon_tap_action: { action: "more-info" }
      }),
      {
        entityId: "light.main",
        domain: "light",
        state: "on",
        name: "Main",
        icon: "mdi:lightbulb",
        available: true,
        readOnly: false,
        attributes: {}
      },
      "icon_tap"
    );

    expect(calls).toEqual([]);
    expect(moreInfo).toEqual([{ entityId: "light.main" }]);
  });

  it("supports native tile icon hold and icon double-tap action fields", async () => {
    const ha = hass({ "light.main": entity("light.main", "on") });
    const host = document.createElement("div");
    const moreInfo: unknown[] = [];
    host.addEventListener("hass-more-info", (event) => moreInfo.push((event as CustomEvent).detail));
    const config = normalizeConfig({
      type: "custom:yeelight-light-card",
      entity: "light.main",
      icon_hold_action: { action: "more-info" as const },
      icon_double_tap_action: { action: "more-info" as const }
    });
    const normalized = {
      entityId: "light.main",
      domain: "light",
      state: "on",
      name: "Main",
      icon: "mdi:lightbulb",
      available: true,
      readOnly: false,
      attributes: {}
    };

    await runLovelaceAction(host, ha, config, normalized, "icon_hold");
    await runLovelaceAction(host, ha, config, normalized, "icon_double_tap");

    expect(moreInfo).toEqual([{ entityId: "light.main" }, { entityId: "light.main" }]);
  });

  it("runs perform-action (HA ui_action format) and passes targets through like native call-service", async () => {
    const calls: Array<Record<string, unknown>> = [];
    const ha = hass({ "light.main": entity("light.main", "on") }, calls);
    const host = document.createElement("div");
    const normalized = normalizeEntityForTest("light.main");

    await runLovelaceAction(
      host,
      ha,
      normalizeConfig({
        type: "custom:yeelight-light-card",
        entity: "light.main",
        tap_action: { action: "perform-action", perform_action: "light.turn_on", data: { brightness_pct: 30 } }
      }),
      normalized,
      "tap"
    );
    // 没有目标时只有服务数据：目标可以是设备/区域/标签，HA 侧校验
    await runLovelaceAction(
      host,
      ha,
      normalizeConfig({
        type: "custom:yeelight-light-card",
        entity: "light.main",
        tap_action: { action: "call-service", service: "light.turn_on", service_data: { brightness_pct: 40 }, target: { area_id: "bedroom" } }
      }),
      normalized,
      "tap"
    );
    await runLovelaceAction(
      host,
      ha,
      normalizeConfig({ type: "custom:yeelight-light-card", entity: "light.main", tap_action: { action: "perform-action", perform_action: "scene.turn_on", target: { entity_id: "scene.sleep" } } }),
      normalized,
      "tap"
    );
    await expect(
      runLovelaceAction(host, ha, normalizeConfig({ type: "custom:yeelight-light-card", entity: "light.main", tap_action: { action: "perform-action" } }), normalized, "tap")
    ).rejects.toThrow("perform_action");

    expect(calls).toEqual([
      { domain: "light", service: "turn_on", data: { brightness_pct: 30 } },
      { domain: "light", service: "turn_on", data: { brightness_pct: 40 }, target: { area_id: "bedroom" } },
      { domain: "scene", service: "turn_on", data: {}, target: { entity_id: "scene.sleep" } }
    ]);
  });
});

function normalizeEntityForTest(entityId: string) {
  return {
    entityId,
    domain: entityId.split(".")[0],
    state: "on",
    name: entityId,
    icon: "mdi:lightbulb",
    available: true,
    readOnly: false,
    attributes: {}
  };
}
