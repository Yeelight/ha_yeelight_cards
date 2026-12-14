import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { executeDomainAction, runLovelaceAction } from "../src/actions";
import { normalizeConfig } from "../src/config";
import { renderSelect, renderSlider } from "../src/controls";
import { historyRangeLabel, loadHistorySeries, sparklinePath, toSeries } from "../src/history";
import { loadRegistryIndex, isYeelightProEntity, areaNameForEntity, deviceModel } from "../src/registry";
import { cardStyles } from "../src/styles";
import { render } from "lit";
import { entity, hass, type RegistryFixture } from "./fixtures";
import type { HomeAssistant } from "../src/types";
import "../src/index";

type CardEl = HTMLElement & {
  setConfig: (config: unknown) => void;
  hass: unknown;
  getGridOptions: () => Record<string, unknown>;
  updateComplete: Promise<boolean>;
};

type EditorEl = HTMLElement & {
  setConfig: (config: unknown) => void;
  hass: unknown;
  cardType?: string;
  updateComplete: Promise<boolean>;
};

async function settle(el: { updateComplete: Promise<boolean> }) {
  for (let i = 0; i < 4; i += 1) {
    await el.updateComplete;
    await Promise.resolve();
  }
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe("C-P0-1: 24h history sparkline", () => {
  it("parses HA WS compressed rows { s, lu } and ignores empty strings", () => {
    const win = { start: 0, end: 86_400_000 };
    const series = toSeries(
      "sensor.temp",
      [
        { s: "", lu: 1700000000 },
        { s: "   ", lu: 1700000100 },
        { s: "22.5", lu: 1700000200 },
        { s: "unknown", lu: 1700000300 },
        { s: "24", lu: 1700000400 }
      ] as never,
      win
    );
    expect(series).toBeDefined();
    expect(series?.points).toEqual([22.5, 24]);
    expect(series?.min).toBe(22.5);
    expect(series?.max).toBe(24);
    expect(historyRangeLabel(series!, "°C")).toBe("22.5 – 24 °C");
  });

  it("handles huge point series without stack overflow and preserves true min/max", () => {
    const win = { start: 0, end: 86_400_000 };
    const rows = Array.from({ length: 150_000 }, (_, i) => ({
      s: i === 50_000 ? "-12.5" : i === 120_000 ? "99.5" : String(20 + (i % 10)),
      lu: 1700000000 + i
    }));
    const series = toSeries("sensor.power", rows as never, win);
    expect(series).toBeDefined();
    expect(series!.min).toBe(-12.5);
    expect(series!.max).toBe(99.5);
    expect(series!.points.length).toBeLessThanOrEqual(240);
    expect(sparklinePath(series!.points).startsWith("M")).toBe(true);
  });

  it("continuously refreshes every 15m and resumes after disconnect/reconnect", async () => {
    vi.useFakeTimers();
    let calls = 0;
    const ha = hass({ "sensor.temp": entity("sensor.temp", "24", { unit_of_measurement: "°C" }) });
    ha.connection = {};
    ha.callWS = (async (msg: Record<string, unknown>) => {
      if (msg.type === "history/history_during_period") {
        calls += 1;
        return { "sensor.temp": [{ s: "20", lu: 1 }, { s: String(20 + calls), lu: 2 }] };
      }
      return [];
    }) as HomeAssistant["callWS"];
    const card = document.createElement("yeelight-health-card") as CardEl;
    card.setConfig({ type: "custom:yeelight-health-card", entity: "sensor.temp" });
    card.hass = ha;
    document.body.append(card);
    await vi.advanceTimersByTimeAsync(50);
    expect(calls).toBe(1);

    await vi.advanceTimersByTimeAsync(15 * 60 * 1000 + 50);
    expect(calls).toBe(2);

    await vi.advanceTimersByTimeAsync(15 * 60 * 1000 + 50);
    expect(calls).toBe(3);

    card.remove();
    await vi.advanceTimersByTimeAsync(20 * 60 * 1000);
    expect(calls).toBe(3);

    document.body.append(card);
    await vi.advanceTimersByTimeAsync(50);
    expect(calls).toBe(4);
  });
});

describe("C-P0-2: reactive errors, hot setConfig, and control rollback", () => {
  it("renders error banner reactively and rolls back slider DOM value on service failure", async () => {
    const ha = hass({ "light.main": entity("light.main", "on", { friendly_name: "主灯", brightness: 128 }) });
    ha.callService = async () => {
      throw new Error("Service call failed: timeout");
    };
    const card = document.createElement("yeelight-light-card") as CardEl;
    card.setConfig({ type: "custom:yeelight-light-card", entity: "light.main" });
    card.hass = ha;
    document.body.append(card);
    await settle(card);

    const slider = card.shadowRoot?.querySelector("input[type=range]") as HTMLInputElement;
    expect(slider.value).toBe("50");
    slider.value = "95";
    slider.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    await settle(card);

    expect(card.shadowRoot?.querySelector(".error")?.textContent).toContain("timeout");
    expect(slider.value).toBe("50");
  });

  it("re-renders card immediately on hot setConfig and resets stale error", async () => {
    const ha = hass({ "light.main": entity("light.main", "on", { friendly_name: "主灯" }) });
    ha.callService = async () => {
      throw new Error("boom");
    };
    const card = document.createElement("yeelight-light-card") as CardEl;
    card.setConfig({ type: "custom:yeelight-light-card", entity: "light.main", name: "Old Name" });
    card.hass = ha;
    document.body.append(card);
    await settle(card);
    expect(card.shadowRoot?.querySelector(".title")?.textContent).toBe("Old Name");

    card.shadowRoot?.querySelector("button.control-toggle")?.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    await settle(card);
    expect(card.shadowRoot?.querySelector(".error")?.textContent).toContain("boom");

    card.setConfig({ type: "custom:yeelight-light-card", entity: "light.main", name: "New Name" });
    await settle(card);
    expect(card.shadowRoot?.querySelector(".title")?.textContent).toBe("New Name");
    expect(card.shadowRoot?.querySelector(".error")).toBeNull();
  });
});

describe("C-P0-3 & C-P0-4: editor closure and live columns/color/theme", () => {
  it("deletes cleared optional keys, preserves structured entity_name and entities object items, and updates on hot setConfig", async () => {
    if (!customElements.get("ha-form")) {
      customElements.define("ha-form", class extends HTMLElement { data: unknown; schema: unknown; });
    }
    const editor = document.createElement("ha-yeelight-card-editor") as EditorEl;
    editor.setConfig({
      type: "custom:yeelight-room-card",
      entity: "light.a",
      title: "My Title",
      entities: [{ entity: "light.b", name: "床头灯" }]
    });
    editor.hass = hass({ "light.a": entity("light.a", "on"), "light.b": entity("light.b", "on") });
    document.body.append(editor);
    await settle(editor);

    editor.setConfig({
      type: "custom:yeelight-room-card",
      entity: "light.a",
      title: "Changed Externally",
      entities: [{ entity: "light.b", name: "床头灯" }]
    });
    await settle(editor);
    const form = editor.shadowRoot?.querySelector("ha-form") as HTMLElement & { data?: Record<string, unknown> };
    expect(form.data?.title).toBe("Changed Externally");
    expect(form.data?.entities).toEqual(["light.b"]);

    const emitted: Array<Record<string, unknown>> = [];
    editor.addEventListener("config-changed", (e) => emitted.push((e as CustomEvent).detail.config));
    form.dispatchEvent(new CustomEvent("value-changed", {
      detail: { value: { entity: "light.a", name: { type: "device" }, entities: ["light.b"] } },
      bubbles: true,
      composed: true
    }));

    expect(emitted.at(-1)?.title).toBeUndefined();
    expect(emitted.at(-1)?.name).toEqual({ type: "device" });
    expect(emitted.at(-1)?.entities).toEqual([{ entity: "light.b", name: "床头灯" }]);
  });

  it("applies columns, color, and card-level theme CSS variables at runtime", async () => {
    const ha = hass({
      "light.a": entity("light.a", "on", { friendly_name: "主灯" }),
      "light.b": entity("light.b", "off", { friendly_name: "氛围灯" }),
      "light.c": entity("light.c", "off", { friendly_name: "夜灯" })
    }) as HomeAssistant & { themes?: Record<string, unknown> };
    ha.themes = {
      darkMode: true,
      themes: {
        custom_dark: {
          "primary-color": "#208fff",
          modes: { dark: { "yl-accent": "#80bfff" } }
        }
      }
    };
    const card = document.createElement("yeelight-room-card") as CardEl;
    card.setConfig({
      type: "custom:yeelight-room-card",
      entity: "light.a",
      entities: ["light.b", "light.c"],
      columns: 3,
      color: "blue",
      theme: "custom_dark"
    });
    card.hass = ha;
    document.body.append(card);
    await settle(card);

    const haCard = card.shadowRoot?.querySelector("ha-card") as HTMLElement;
    expect(haCard.style.getPropertyValue("--primary-color")).toBe("#208fff");
    expect(haCard.style.getPropertyValue("--yl-accent")).toBe("#80bfff");
    expect(haCard.style.getPropertyValue("--yc-accent")).toContain("blue");
    const tiles = card.shadowRoot?.querySelector(".tiles") as HTMLElement;
    expect(tiles.style.getPropertyValue("--yc-columns")).toBe("3");
  });
});

describe("C-P0-5: distinct tile titles", () => {
  it("prefers entities[].name and friendly_name instead of collapsing scenes to identical labels", async () => {
    const ha = hass({
      "select.mode": entity("select.mode", "观影", { friendly_name: "场景模式", options: ["观影", "睡眠"] }),
      "scene.movie": entity("scene.movie", "unknown", { friendly_name: "观影氛围" }),
      "scene.sleep": entity("scene.sleep", "unknown", { friendly_name: "安心睡眠" }),
      "button.all_off": entity("button.all_off", "unknown", { friendly_name: "旋钮一键全关" })
    });
    const card = document.createElement("yeelight-scene-card") as CardEl;
    card.setConfig({
      type: "custom:yeelight-scene-card",
      entity: "select.mode",
      entities: [{ entity: "scene.movie", name: "客厅影院" }, "scene.sleep", "button.all_off"]
    });
    card.hass = ha;
    document.body.append(card);
    await settle(card);

    const titles = Array.from(card.shadowRoot?.querySelectorAll(".tile strong") ?? []).map((el) => el.textContent?.trim());
    expect(titles).toEqual(expect.arrayContaining(["客厅影院", "安心睡眠", "旋钮一键全关"]));
    expect(new Set(titles).size).toBe(3);
  });
});

describe("C-P0-6: tile keyboard guard", () => {
  it("does not hijack Enter or Space on inner native controls inside a tile", async () => {
    const ha = hass({
      "light.main": entity("light.main", "on", { friendly_name: "主灯" }),
      "light.amb": entity("light.amb", "on", { friendly_name: "氛围灯" })
    });
    const card = document.createElement("yeelight-room-card") as CardEl;
    card.setConfig({ type: "custom:yeelight-room-card", entity: "light.main", entities: ["light.amb"] });
    card.hass = ha;
    document.body.append(card);
    await settle(card);

    const moreInfo: unknown[] = [];
    card.addEventListener("hass-more-info", (e) => moreInfo.push((e as CustomEvent).detail));
    const btn = card.shadowRoot?.querySelector(".tile button.control-toggle") as HTMLButtonElement;
    const ev = new KeyboardEvent("keydown", { key: " ", bubbles: true, composed: true, cancelable: true });
    btn.dispatchEvent(ev);
    expect(moreInfo).toEqual([]);
    expect(ev.defaultPrevented).toBe(false);
  });
});

describe("C-P0-7: room-card group domain support", () => {
  it("renders toggle, counts lighting layers, uses lightbulb-group icon, and calls homeassistant service", async () => {
    const calls: Array<Record<string, unknown>> = [];
    const ha = hass({ "group.living_room": entity("group.living_room", "on", { friendly_name: "客厅灯组" }) }, calls);
    const card = document.createElement("yeelight-room-card") as CardEl;
    card.setConfig({ type: "custom:yeelight-room-card", entity: "group.living_room" });
    card.hass = ha;
    document.body.append(card);
    await settle(card);

    expect(card.shadowRoot?.textContent).toContain("已开启 1/1 个照明层");
    const icon = card.shadowRoot?.querySelector(".header ha-icon") as HTMLElement & { icon?: string };
    expect(icon?.icon).toBe("mdi:lightbulb-group");
    const toggle = card.shadowRoot?.querySelector("button.control-toggle") as HTMLButtonElement;
    expect(toggle).toBeTruthy();
    toggle.click();
    await settle(card);
    expect(calls.at(-1)).toEqual({ domain: "homeassistant", service: "turn_off", data: { entity_id: "group.living_room" } });

    await executeDomainAction(ha, "group.living_room", "turn_on");
    expect(calls.at(-1)).toEqual({ domain: "homeassistant", service: "turn_on", data: { entity_id: "group.living_room" } });
  });
});

describe("C-P1-1: layout, box-sizing, single header state, single radius source", () => {
  it("uses auto rows by default, border-box sizing, ha-card-border-radius, and avoids duplicate header state", async () => {
    const css = String(cardStyles.cssText ?? cardStyles);
    expect(css).toContain("box-sizing: border-box");
    expect(css).toContain("--yc-radius: var(--ha-card-border-radius, 12px)");
    expect(css).not.toContain("--yl-radius-card");

    const card = document.createElement("yeelight-room-card") as CardEl;
    card.setConfig({ type: "custom:yeelight-room-card", entity: "light.main" });
    card.hass = hass({ "light.main": entity("light.main", "on", { friendly_name: "主灯" }) });
    document.body.append(card);
    await settle(card);

    expect(card.getGridOptions().rows).toBe("auto");
    expect(card.shadowRoot?.querySelector(".header .subtitle")).toBeNull();
    expect(card.shadowRoot?.querySelector(".header .state")?.textContent?.trim()).toBe("开启");
  });
});

describe("C-P1-2: bilingual, registry non-admin & backoff, lucore heuristics", () => {
  it("localizes getEntitySuggestion and recognizes lucore & registry platforms", () => {
    const enHass = hass({ "switch.gateway_relay": entity("switch.gateway_relay", "on", { friendly_name: "Hallway Relay" }) }) as HomeAssistant & {
      entities?: Record<string, unknown>;
      devices?: Record<string, unknown>;
    };
    enHass.locale = { language: "en" };
    enHass.entities = { "switch.gateway_relay": { entity_id: "switch.gateway_relay", platform: "lucore_gateway", device_id: "dev-1" } };
    enHass.devices = { "dev-1": { id: "dev-1", manufacturer: "Lucore", model: "Switch" } };

    const roomMeta = window.customCards?.find((c) => c.type === "yeelight-room-card");
    const suggestion = (roomMeta?.getEntitySuggestion as (h: unknown, id: string) => { label?: string } | null)?.(enHass, "switch.gateway_relay");
    expect(suggestion?.label).toBe("Yeelight Room");
  });

  it("reads hass.entities/devices/areas directly and falls back to list_for_display with short error backoff", async () => {
    vi.useFakeTimers();
    const wsCalls: string[] = [];
    const haWithLive = hass({}) as HomeAssistant & { entities?: Record<string, unknown>; devices?: Record<string, unknown>; areas?: Record<string, unknown> };
    haWithLive.entities = { "light.l1": { entity_id: "light.l1", platform: "lucore_gateway", device_id: "d1", area_id: "a1" } };
    haWithLive.devices = { d1: { id: "d1", manufacturer: "Yeelight", model: "Pro S20" } };
    haWithLive.areas = { a1: { area_id: "a1", name: "客厅" } };
    haWithLive.callWS = (async (msg: Record<string, unknown>) => { wsCalls.push(String(msg.type)); return []; }) as HomeAssistant["callWS"];

    const idx1 = await loadRegistryIndex(haWithLive);
    expect(isYeelightProEntity(idx1, "light.l1")).toBe(true);
    expect(areaNameForEntity(idx1, "light.l1")).toBe("客厅");
    expect(deviceModel(idx1, "light.l1")).toBe("Yeelight Pro S20");
    expect(wsCalls).toEqual([]);

    const conn = {};
    let fail = true;
    const wsOnly = hass({}) as HomeAssistant;
    wsOnly.connection = conn;
    const wsTypes: string[] = [];
    wsOnly.callWS = (async (msg: Record<string, unknown>) => {
      wsTypes.push(String(msg.type));
      if (fail) throw new Error("temporary");
      if (msg.type === "config/entity_registry/list") throw new Error("unauthorized");
      if (msg.type === "config/entity_registry/list_for_display") {
        return { entities: [{ ei: "light.n1", pl: "yeelight_pro", di: "d2", ai: "a2" }] };
      }
      return [];
    }) as HomeAssistant["callWS"];
    const failedIdx = await loadRegistryIndex(wsOnly);
    expect(failedIdx.status).toBe("unavailable");
    expect(wsTypes).not.toContain("entity_registry/list");

    fail = false;
    vi.setSystemTime(Date.now() + 20 * 1000);
    const recovered = await loadRegistryIndex(wsOnly);
    expect(recovered.status).toBe("ready");
    expect(isYeelightProEntity(recovered, "light.n1")).toBe(true);
  });
});

describe("C-P1-3: gestures, URL protocol, controls, healthTone, docs", () => {
  it("defaults icon_hold/icon_double_tap to none, guards unsafe URLs, and passes target as 4th callService arg", async () => {
    const calls: unknown[][] = [];
    const ha = hass({ "light.main": entity("light.main", "on") });
    ha.callService = async (...args: unknown[]) => { calls.push(args); };
    const host = document.createElement("div");
    const moreInfo: unknown[] = [];
    host.addEventListener("hass-more-info", (e) => moreInfo.push((e as CustomEvent).detail));
    const normalized = { entityId: "light.main", domain: "light", state: "on", name: "Main", icon: "mdi:lightbulb", available: true, readOnly: false, attributes: {} };
    const cfg = normalizeConfig({ type: "custom:yeelight-light-card", entity: "light.main" });

    await runLovelaceAction(host, ha, cfg, normalized, "icon_hold");
    await runLovelaceAction(host, ha, cfg, normalized, "icon_double_tap");
    expect(moreInfo).toEqual([]);

    await expect(
      runLovelaceAction(host, ha, normalizeConfig({ type: "custom:yeelight-light-card", entity: "light.main", tap_action: { action: "url", url_path: "javascript:alert(1)" } }), normalized, "tap")
    ).rejects.toThrow();

    await runLovelaceAction(
      host,
      ha,
      normalizeConfig({ type: "custom:yeelight-light-card", entity: "light.main", tap_action: { action: "call-service", service: "light.turn_on", service_data: { brightness_pct: 50 }, target: { area_id: "living" } } }),
      normalized,
      "tap"
    );
    expect(calls.at(-1)).toEqual(["light", "turn_on", { brightness_pct: 50 }, { area_id: "living" }]);
  });

  it("supports color_temp_kelvin, rgb_color, effect placeholder, NaN/empty guards, and inverted healthTone", async () => {
    const calls: Array<Record<string, unknown>> = [];
    const ha = hass({
      "light.strip": entity("light.strip", "on", {
        friendly_name: "灯带",
        brightness: 200,
        color_temp_kelvin: 4000,
        min_color_temp_kelvin: 2700,
        max_color_temp_kelvin: 6500,
        rgb_color: [255, 128, 0],
        supported_color_modes: ["color_temp", "rgb"],
        effect_list: ["Flow", "Night"]
      })
    }, calls);
    const card = document.createElement("yeelight-strip-card") as CardEl;
    card.setConfig({ type: "custom:yeelight-strip-card", entity: "light.strip" });
    card.hass = ha;
    document.body.append(card);
    await settle(card);

    const sliders = card.shadowRoot?.querySelectorAll("input[type=range]") ?? [];
    expect(sliders.length).toBe(2);
    const colorInput = card.shadowRoot?.querySelector("input[type=color]") as HTMLInputElement;
    expect(colorInput).toBeTruthy();
    expect(colorInput.value).toBe("#ff8000");

    const effectSelect = card.shadowRoot?.querySelector("select") as HTMLSelectElement;
    expect(effectSelect.value).toBe("");

    const sliderChanges: number[] = [];
    const c1 = document.createElement("div");
    render(renderSlider({ min: 0, max: 100, step: 1, value: 50, label: "x", onChange: (v) => sliderChanges.push(v) }), c1);
    const range = c1.querySelector("input") as HTMLInputElement;
    let rawSliderVal = "not-a-number";
    Object.defineProperty(range, "value", { get: () => rawSliderVal, set: (v: string) => { rawSliderVal = v; }, configurable: true });
    range.dispatchEvent(new Event("change"));
    expect(sliderChanges).toEqual([]);

    const selectChanges: string[] = [];
    const c2 = document.createElement("div");
    render(renderSelect({ hass: ha, label: "效果", options: ["Flow"], value: "", placeholder: "选择效果", onChange: (v) => selectChanges.push(v) }), c2);
    const sel = c2.querySelector("select") as HTMLSelectElement;
    sel.value = "";
    sel.dispatchEvent(new Event("change"));
    expect(selectChanges).toEqual([]);

    const healthCard = document.createElement("yeelight-health-card") as CardEl;
    healthCard.setConfig({
      type: "custom:yeelight-health-card",
      entity: "sensor.fw",
      entities: ["binary_sensor.fault", "binary_sensor.ok_bat", "binary_sensor.online"]
    });
    healthCard.hass = hass({
      "sensor.fw": entity("sensor.fw", "1.0", { friendly_name: "固件" }),
      "binary_sensor.fault": entity("binary_sensor.fault", "on", { friendly_name: "故障", device_class: "problem" }),
      "binary_sensor.ok_bat": entity("binary_sensor.ok_bat", "off", { friendly_name: "低电量", device_class: "battery" }),
      "binary_sensor.online": entity("binary_sensor.online", "on", { friendly_name: "在线", device_class: "connectivity" })
    });
    document.body.append(healthCard);
    await settle(healthCard);
    const dots = Array.from(healthCard.shadowRoot?.querySelectorAll(".tile") ?? []).map((t) => [
      t.querySelector("strong")?.textContent?.trim(),
      t.querySelector(".dot")?.className
    ]);
    expect(dots).toContainEqual(["故障", "dot danger"]);
    expect(dots).toContainEqual(["低电量", "dot good"]);
    expect(dots).toContainEqual(["在线", "dot good"]);

    const docs = ["README.md", "README_zh.md"].map((f) => readFileSync(resolve(import.meta.dirname, "..", f), "utf8")).join("\n");
    expect(docs).not.toContain("18124");
  });
});
describe("additional gesture, registry, and edge-case coverage", () => {
  it("does not prevent contextmenu when hold_action is unset, prevents double icon_tap on dblclick, and supports surface keyboard", async () => {
    vi.useFakeTimers();
    const calls: Array<Record<string, unknown>> = [];
    const ha = hass({ "light.main": entity("light.main", "on", { friendly_name: "主灯" }) }, calls);
    const card = document.createElement("yeelight-light-card") as CardEl;
    card.setConfig({
      type: "custom:yeelight-light-card",
      entity: "light.main",
      tap_action: { action: "toggle" },
      icon_tap_action: { action: "toggle" },
      icon_double_tap_action: { action: "more-info" }
    });
    card.hass = ha;
    document.body.append(card);
    await settle(card);

    const surface = card.shadowRoot?.querySelector(".card") as HTMLElement;
    const ctxUnset = new MouseEvent("contextmenu", { bubbles: true, composed: true, cancelable: true });
    surface.dispatchEvent(ctxUnset);
    expect(ctxUnset.defaultPrevented).toBe(false);

    // Keyboard Enter on card surface triggers tap_action
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true, cancelable: true }));
    await Promise.resolve();
    expect(calls).toEqual([{ domain: "light", service: "turn_off", data: { entity_id: "light.main" } }]);

    // Double-click on icon should fire icon_double_tap once, NOT icon_tap twice
    calls.length = 0;
    const moreInfo: unknown[] = [];
    card.addEventListener("hass-more-info", (e) => moreInfo.push((e as CustomEvent).detail));
    const iconBtn = card.shadowRoot?.querySelector("button.icon") as HTMLButtonElement;
    iconBtn.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    iconBtn.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    iconBtn.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true, cancelable: true }));
    await vi.advanceTimersByTimeAsync(300);
    expect(calls).toEqual([]);
    expect(moreInfo).toEqual([{ entityId: "light.main" }]);
  });

  it("auto-groups non-Pro standard HA same-device entities on room/channel cards", async () => {
    const ha = hass(
      {
        "light.hue_main": entity("light.hue_main", "on", { friendly_name: "客厅吸顶灯" }),
        "light.hue_amb": entity("light.hue_amb", "off", { friendly_name: "客厅氛围灯" }),
        "sensor.hue_lux": entity("sensor.hue_lux", "200", { friendly_name: "光照度", unit_of_measurement: "lx" })
      },
      [],
      {
        entities: [
          { entity_id: "light.hue_main", platform: "yeelight", device_id: "yl-1" },
          { entity_id: "light.hue_amb", platform: "yeelight", device_id: "yl-1" },
          { entity_id: "sensor.hue_lux", platform: "yeelight", device_id: "yl-1" }
        ]
      }
    );
    const card = document.createElement("yeelight-room-card") as CardEl;
    card.setConfig({ type: "custom:yeelight-room-card", entity: "light.hue_main" });
    card.hass = ha;
    document.body.append(card);
    for (let i = 0; i < 10; i += 1) {
      await card.updateComplete;
      await new Promise((r) => setTimeout(r, 0));
    }
    const text = card.shadowRoot?.textContent ?? "";
    expect(text).toContain("客厅氛围灯");
    expect(text).toContain("光照度");
  });

  it("clamps number safely with step <= 0 and avoids float drift, and executes color_temp/rgb_color", async () => {
    const calls: Array<Record<string, unknown>> = [];
    const ha = hass({
      "number.rate": entity("number.rate", "0.2", { min: 0, max: 1, step: 0.1 }),
      "number.bad_step": entity("number.bad_step", "5", { min: 0, max: 10, step: 0 }),
      "light.strip": entity("light.strip", "on", {})
    }, calls);
    await executeDomainAction(ha, "number.rate", "number", 0.30000000000000004);
    await executeDomainAction(ha, "number.bad_step", "number", 7.2);
    await executeDomainAction(ha, "light.strip", "color_temp", 4200);
    await executeDomainAction(ha, "light.strip", "rgb_color", "#ff8000");
    await expect(executeDomainAction(ha, "number.rate", "number", Number.NaN)).rejects.toThrow();
    expect(calls).toEqual([
      { domain: "number", service: "set_value", data: { entity_id: "number.rate", value: 0.3 } },
      { domain: "number", service: "set_value", data: { entity_id: "number.bad_step", value: 7 } },
      { domain: "light", service: "turn_on", data: { entity_id: "light.strip", color_temp_kelvin: 4200 } },
      { domain: "light", service: "turn_on", data: { entity_id: "light.strip", rgb_color: [255, 128, 0] } }
    ]);
  });

  it("exposes room sensor/binary_sensor in entities selector and show_diagnostics only on device card", async () => {
    if (!customElements.get("ha-form")) {
      customElements.define("ha-form", class extends HTMLElement { data: unknown; schema: unknown; });
    }
    const flatten = (s: Array<Record<string, unknown>>): Array<Record<string, unknown>> =>
      s.flatMap((i) => (Array.isArray(i.schema) ? flatten(i.schema as Array<Record<string, unknown>>) : [i]));
    const roomEditor = document.createElement("ha-yeelight-card-editor") as EditorEl;
    roomEditor.setConfig({ type: "custom:yeelight-room-card", entity: "light.a" });
    roomEditor.hass = hass({ "light.a": entity("light.a", "on") });
    document.body.append(roomEditor);
    await settle(roomEditor);
    const roomSchema = flatten((roomEditor.shadowRoot?.querySelector("ha-form") as HTMLElement & { schema: Array<Record<string, unknown>> }).schema);
    const roomEntitiesField = roomSchema.find((i) => i.name === "entities") as { selector?: { entity?: { domain?: string[] } } };
    expect(roomEntitiesField?.selector?.entity?.domain).toEqual(expect.arrayContaining(["light", "group", "sensor", "binary_sensor"]));
    expect(roomSchema.some((i) => i.name === "show_diagnostics")).toBe(false);

    const devEditor = document.createElement("ha-yeelight-card-editor") as EditorEl;
    devEditor.setConfig({ type: "custom:yeelight-device-card", entity: "light.a" });
    devEditor.hass = hass({ "light.a": entity("light.a", "on") });
    document.body.append(devEditor);
    await settle(devEditor);
    const devSchema = flatten((devEditor.shadowRoot?.querySelector("ha-form") as HTMLElement & { schema: Array<Record<string, unknown>> }).schema);
    expect(devSchema.some((i) => i.name === "show_diagnostics")).toBe(true);
  });
});
