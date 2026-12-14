import { describe, expect, it } from "vitest";
import { entity, hass, type RegistryFixture } from "./fixtures";
import { cardStyles } from "../src/styles";
import "../src/index";

describe("card rendering", () => {
  it("renders a light card and dispatches more-info", async () => {
    const card = document.createElement("yeelight-light-card") as HTMLElement & { setConfig: (config: unknown) => void; hass: unknown; updateComplete: Promise<boolean> };
    card.setConfig({ type: "custom:yeelight-light-card", entity: "light.office" });
    card.hass = hass({ "light.office": entity("light.office", "on", { friendly_name: "Office" }) });
    document.body.append(card);
    await card.updateComplete;
    expect(card.shadowRoot?.textContent).toContain("Office");
    let detail: unknown;
    card.addEventListener("hass-more-info", (event) => (detail = (event as CustomEvent).detail));
    card.shadowRoot?.querySelector("button.icon")?.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    expect(detail).toEqual({ entityId: "light.office" });
    card.remove();
  });

  it("renders Chinese UI labels from Home Assistant locale", async () => {
    const card = document.createElement("yeelight-room-card") as HTMLElement & { setConfig: (config: unknown) => void; hass: unknown; updateComplete: Promise<boolean> };
    card.setConfig({ type: "custom:yeelight-room-card", entity: "light.office", entities: ["light.ambient"], show_controls: true });
    card.hass = hass({
      "light.office": entity("light.office", "off", { friendly_name: "主灯" }),
      "light.ambient": entity("light.ambient", "on", { friendly_name: "氛围灯" })
    });
    document.body.append(card);
    await card.updateComplete;
    const text = card.shadowRoot?.textContent ?? "";
    expect(text).toContain("Yeelight 房间");
    expect(text).toContain("已开启 1/2 个照明层");
    expect(text).toContain("开启");
    expect(text).not.toContain("lighting layers active");
    expect(text).not.toContain("Turn on");
    card.remove();
  });

  it("normalizes empty configs with the concrete card type fallback", async () => {
    const card = document.createElement("yeelight-panel-card") as HTMLElement & { setConfig: (config: unknown) => void; hass: unknown; updateComplete: Promise<boolean> };
    card.setConfig({});
    card.hass = hass({ "light.office": entity("light.office", "on", { friendly_name: "书房灯" }) });
    document.body.append(card);
    await card.updateComplete;

    expect(card.shadowRoot?.textContent).toContain("请选择一个 Home Assistant 实体");
    card.remove();
  });

  it("uses sanitized HA sections grid options from config", async () => {
    const card = document.createElement("yeelight-device-card") as HTMLElement & {
      setConfig: (config: unknown) => void;
      getGridOptions: () => Record<string, number>;
    };
    card.setConfig({
      type: "custom:yeelight-device-card",
      entity: "light.office",
      grid_options: { columns: 9, rows: 4, min_columns: 4, min_rows: 3, invalid: "bad" }
    });

    expect(card.getGridOptions()).toEqual({ columns: 9, rows: 4, min_columns: 4, min_rows: 3 });
  });

  it("applies native display fields at runtime", async () => {
    const card = document.createElement("yeelight-light-card") as HTMLElement & { setConfig: (config: unknown) => void; hass: unknown; updateComplete: Promise<boolean> };
    card.setConfig({
      type: "custom:yeelight-light-card",
      entity: "light.office",
      title: "Lighting title",
      theme: "lucore_light",
      icon_height: "48",
      content_layout: "vertical",
      show_name: false,
      hide_state: true
    });
    card.hass = hass({ "light.office": entity("light.office", "on", { friendly_name: "Office" }) });
    document.body.append(card);
    await card.updateComplete;

    const haCard = card.shadowRoot?.querySelector("ha-card") as HTMLElement & { header?: string; theme?: string };
    expect(haCard?.header).toBe("Lighting title");
    expect(haCard?.theme).toBe("lucore_light");
    expect(card.shadowRoot?.querySelector(".card")?.classList.contains("vertical")).toBe(true);
    expect(card.shadowRoot?.querySelector(".icon")?.getAttribute("style")).toContain("48px");
    expect(card.shadowRoot?.querySelector(".title")).toBeNull();
    expect(card.shadowRoot?.querySelector(".state")).toBeNull();
    card.remove();
  });

  it("auto-groups same-device Yeelight Pro capabilities without editor-side association", async () => {
    const card = document.createElement("yeelight-channel-card") as HTMLElement & { setConfig: (config: unknown) => void; hass: unknown; updateComplete: Promise<boolean> };
    card.setConfig({ type: "custom:yeelight-channel-card", entity: "light.main" });
    card.hass = hass(
      {
        "light.main": entity("light.main", "on", { friendly_name: "主光" }),
        "light.ambient": entity("light.ambient", "off", { friendly_name: "氛围灯" }),
        "switch.relay": entity("switch.relay", "off", { friendly_name: "继电器" }),
        "sensor.lux": entity("sensor.lux", "328", { friendly_name: "照度", unit_of_measurement: "lx" }),
        "button.movie": entity("button.movie", "unknown", { friendly_name: "观影场景" }),
        "light.other_brand": entity("light.other_brand", "on", { friendly_name: "第三方灯" })
      },
      [],
      {
        entities: [
          { entity_id: "light.main", platform: "yeelight_pro", device_id: "lamp-1" },
          { entity_id: "light.ambient", platform: "yeelight_pro", device_id: "lamp-1" },
          { entity_id: "switch.relay", platform: "yeelight_pro", device_id: "lamp-1" },
          { entity_id: "sensor.lux", platform: "yeelight_pro", device_id: "lamp-1" },
          { entity_id: "button.movie", platform: "yeelight_pro", device_id: "lamp-1" },
          { entity_id: "light.other_brand", platform: "other_platform", device_id: "lamp-1" }
        ]
      }
    );
    document.body.append(card);
    await waitForText(card, "照度");

    const text = card.shadowRoot?.textContent ?? "";
    expect(text).toContain("氛围光");
    expect(text).toContain("继电器");
    expect(text).toContain("照度");
    expect(text).not.toContain("场景 未知");
    expect(text).not.toContain("观影场景");
    expect(text).not.toContain("第三方灯");
    card.remove();
  });

  it("renders scene and button entities as actionable entries instead of unknown state noise", async () => {
    const card = document.createElement("yeelight-scene-card") as HTMLElement & { setConfig: (config: unknown) => void; hass: unknown; updateComplete: Promise<boolean> };
    card.setConfig({ type: "custom:yeelight-scene-card", entity: "button.movie", entities: ["scene.sleep"] });
    card.hass = hass({
      "button.movie": entity("button.movie", "unknown", { friendly_name: "观影模式" }),
      "scene.sleep": entity("scene.sleep", "unknown", { friendly_name: "睡眠模式" })
    });
    document.body.append(card);
    await card.updateComplete;

    const text = card.shadowRoot?.textContent ?? "";
    expect(text).toContain("可执行");
    expect(text).not.toContain("未知");
    card.remove();
  });

  it("badges Yeelight Pro entities with the brand chip and brand class", async () => {
    const card = mount("yeelight-channel-card", { entity: "light.main" }, hass({ "light.main": entity("light.main", "on", { friendly_name: "主灯" }) }));
    await waitFor(card, () => card.shadowRoot?.querySelector(".chip.brand"));
    expect(card.shadowRoot?.querySelector(".card")?.classList.contains("pro")).toBe(true);
    expect(card.shadowRoot?.querySelector(".chip.brand")?.textContent).toBe("Yeelight Pro");
    card.remove();

    const registry: RegistryFixture = { entities: [{ entity_id: "light.main", platform: "hue" }], messages: [] };
    const plain = mount("yeelight-channel-card", { entity: "light.main" }, hass({ "light.main": entity("light.main", "on", { friendly_name: "主灯" }) }, [], registry));
    await waitFor(plain, () => registry.messages?.some((message) => message.type === "config/entity_registry/list"));
    await settle(plain);
    expect(plain.shadowRoot?.querySelector(".card")?.classList.contains("pro")).toBe(false);
    expect(plain.shadowRoot?.querySelector(".chip.brand")).toBeNull();
    plain.remove();
  });

  it("device card lists every same-device entity, pushes diagnostics last and hides them on demand", async () => {
    const registry: RegistryFixture = {
      messages: [],
      entities: [
        { entity_id: "light.main", platform: "hue", device_id: "lamp-1" },
        { entity_id: "switch.relay", platform: "hue", device_id: "lamp-1" },
        { entity_id: "sensor.fw", platform: "hue", device_id: "lamp-1", entity_category: "diagnostic" }
      ],
      devices: [{ id: "lamp-1", manufacturer: "Yeelight", model: "Mesh Bulb", area_id: "living" }],
      areas: [{ area_id: "living", name: "客厅" }]
    };
    const states = {
      "light.main": entity("light.main", "on", { friendly_name: "主灯", brightness: 120 }),
      "switch.relay": entity("switch.relay", "off", { friendly_name: "继电器" }),
      "sensor.fw": entity("sensor.fw", "1.2.3", { friendly_name: "固件" })
    };
    const card = mount("yeelight-device-card", { entity: "light.main", secondary_info: "area" }, hass(states, [], registry));
    await waitForText(card, "固件");
    const tiles = Array.from(card.shadowRoot?.querySelectorAll(".tile") ?? []);
    expect(tiles.map((tile) => tile.querySelector("strong")?.textContent)).toEqual(["继电器", "固件"]);
    expect(tiles[1]?.querySelector(".tag")?.textContent).toBe("诊断");
    const text = card.shadowRoot?.textContent ?? "";
    expect(text).toContain("客厅");
    expect(text).toContain("Yeelight Mesh Bulb");
    expect(card.shadowRoot?.querySelector(".subtitle")?.textContent).toBe("客厅");
    card.remove();

    const hidden = mount("yeelight-device-card", { entity: "light.main", show_diagnostics: false }, hass(states, [], registry));
    await waitForText(hidden, "继电器");
    expect(hidden.shadowRoot?.textContent).not.toContain("固件");
    hidden.remove();
  });

  it("opens more-info from tiles and keeps inner native controls from firing surface gestures", async () => {
    const calls: Array<Record<string, unknown>> = [];
    const card = mount(
      "yeelight-room-card",
      { entity: "light.office", entities: ["light.ambient"], tap_action: { action: "toggle" } },
      hass({ "light.office": entity("light.office", "on"), "light.ambient": entity("light.ambient", "on") }, calls)
    );
    await settle(card);
    const moreInfo: unknown[] = [];
    card.addEventListener("hass-more-info", (event) => moreInfo.push((event as CustomEvent).detail));
    const tile = card.shadowRoot?.querySelector(".tile") as HTMLElement;
    expect(tile.getAttribute("tabindex")).toBe("0");

    tile.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    expect(moreInfo).toEqual([{ entityId: "light.ambient" }]);
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(calls).toEqual([]);

    const inner = tile.querySelector("button.control-toggle") as HTMLElement;
    inner.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    expect(moreInfo).toHaveLength(1);
    expect(calls).toEqual([{ domain: "light", service: "turn_off", data: { entity_id: "light.ambient" } }]);

    tile.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true }));
    expect(moreInfo).toHaveLength(2);
    card.remove();
  });

  it("renders area names and rich state content from HA registry and attributes", async () => {
    const card = mount(
      "yeelight-light-card",
      { entity: "light.office", secondary_info: "area", state_content: ["state", "brightness", "color-temp", "effect"] },
      hass(
        { "light.office": entity("light.office", "on", { friendly_name: "书房灯", brightness: 210, color_temp_kelvin: 4000, effect: "夜读" }) },
        [],
        { entities: [{ entity_id: "light.office", platform: "hue", area_id: "study" }], areas: [{ area_id: "study", name: "书房" }] }
      )
    );
    await waitFor(card, () => card.shadowRoot?.querySelector(".subtitle")?.textContent === "书房");
    expect(card.shadowRoot?.querySelector(".subtitle")?.textContent).toBe("书房");
    expect(card.shadowRoot?.querySelector(".state")?.textContent).toBe("开启 · 82% · 4000 K · 夜读");
    card.remove();
  });

  it("draws a 24h history sparkline for numeric sensors through the recorder websocket", async () => {
    const registry: RegistryFixture = {
      messages: [],
      entities: [{ entity_id: "sensor.temp", platform: "yeelight_pro" }],
      history: { "sensor.temp": [{ state: "20" }, { state: "23" }, { state: "26" }] }
    };
    const card = mount(
      "yeelight-health-card",
      { entity: "sensor.temp" },
      hass({ "sensor.temp": entity("sensor.temp", "26", { friendly_name: "温度", unit_of_measurement: "°C" }) }, [], registry)
    );
    await waitForText(card, "近 24 小时");
    expect(card.shadowRoot?.querySelector("svg.sparkline path.line")).toBeTruthy();
    expect(card.shadowRoot?.querySelector(".range")?.textContent).toBe("近 24 小时 20 – 26 °C");
    expect(registry.messages?.filter((message) => message.type === "history/history_during_period")).toHaveLength(1);
    card.remove();
  });

  it("maps brand variables onto native HA controls without deprecated tokens", () => {
    const css = String(cardStyles.cssText ?? cardStyles);
    for (const token of ["--yl-warm", "--yl-muted", "--yl-border", "--yl-surface-soft", "--yl-state-good-color", "--yl-control-active-color", "--ha-switch-min-touch-size", "--control-slider-color", "--ha-color-fill-primary-normal-resting", "prefers-reduced-motion", ":focus-visible"]) {
      expect(css).toContain(token);
    }
    expect(css).not.toMatch(/--paper-|--mdc-select-|--mdc-text-field-|--mdc-list-item-|--mdc-menu-|switch-checked-|ha-select-background|ha-picker-field|state-icon-active-color|--sidebar-/);
  });
});

type CardElement = HTMLElement & { setConfig: (config: unknown) => void; hass: unknown; updateComplete: Promise<boolean> };

function mount(tag: string, config: Record<string, unknown>, ha: unknown): CardElement {
  const card = document.createElement(tag) as CardElement;
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = ha;
  document.body.append(card);
  return card;
}

async function settle(card: CardElement): Promise<void> {
  for (let index = 0; index < 3; index += 1) {
    await card.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

/** 注册表与历史都是异步到达的：按谓词轮询而不是按文本，避免被 friendly_name 等同名字符串骗过。 */
async function waitFor(card: HTMLElement & { updateComplete: Promise<boolean> }, ready: () => unknown): Promise<void> {
  for (let index = 0; index < 20; index += 1) {
    await card.updateComplete;
    if (ready()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throw new Error("condition not met");
}

async function waitForText(card: HTMLElement & { updateComplete: Promise<boolean> }, expected: string): Promise<void> {
  for (let index = 0; index < 10; index += 1) {
    await card.updateComplete;
    if (card.shadowRoot?.textContent?.includes(expected)) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}
