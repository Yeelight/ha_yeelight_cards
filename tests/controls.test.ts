import { afterEach, describe, expect, it } from "vitest";
import { render } from "lit";
import { isNativeControlEvent, renderActionButton, renderSelect, renderSlider, renderToggle } from "../src/controls";
import { hass } from "./fixtures";

function mount(template: ReturnType<typeof renderToggle>): HTMLElement {
  const container = document.createElement("div");
  document.body.append(container);
  render(template, container);
  return container;
}

function click(target: Element): Event {
  const event = new MouseEvent("click", { bubbles: true, composed: true });
  target.dispatchEvent(event);
  return event;
}

describe("native control helpers", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it("falls back to accessible HTML controls when HA elements are not registered", () => {
    const toggles: boolean[] = [];
    const toggleContainer = mount(renderToggle({ checked: false, label: "主灯", onLabel: "开启", offLabel: "关闭", onChange: (checked) => toggles.push(checked) }));
    const toggle = toggleContainer.querySelector("button.control-toggle") as HTMLButtonElement;
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(toggle.getAttribute("aria-label")).toBe("主灯");
    expect(toggle.textContent).toContain("开启");
    click(toggle);
    expect(toggles).toEqual([true]);

    const sliderValues: number[] = [];
    const sliderContainer = mount(renderSlider({ min: 0, max: 255, step: 1, value: 120, label: "亮度", onChange: (value) => sliderValues.push(value) }));
    const range = sliderContainer.querySelector("input[type=range]") as HTMLInputElement;
    expect(range.value).toBe("120");
    expect(range.getAttribute("aria-label")).toBe("亮度");
    range.value = "80";
    range.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    expect(sliderValues).toEqual([80]);

    const container = mount(renderSelect({ hass: undefined, label: "模式", options: ["a", "b"], value: "b", onChange: () => undefined }));
    const select = container.querySelector("select")!;
    expect(select.querySelectorAll("option")).toHaveLength(2);
    expect((select as HTMLSelectElement).value).toBe("b");
    expect(select.closest(".control-select-fallback")?.textContent).toContain("模式");

    const empty = mount(renderSelect({ hass: undefined, label: "效果", options: [], value: "", onChange: () => undefined }));
    expect(empty.children).toHaveLength(0);

    const actions: Event[] = [];
    const button = mount(renderActionButton({ label: "执行", onClick: (event) => actions.push(event) }));
    const action = button.querySelector("button.control-action")!;
    expect(action.textContent).toContain("执行");
    click(action);
    expect(actions).toHaveLength(1);
  });

  it("treats HA control internals as native controls while ignoring plain tile surfaces", () => {
    const container = mount(renderToggle({ checked: true, label: "灯", onLabel: "开", offLabel: "关", onChange: () => undefined }));
    const inner = document.createElement("span");
    const button = container.querySelector("button.control-toggle")!;
    button.append(inner);
    expect(isNativeControlEvent(click(inner))).toBe(true);

    const tile = document.createElement("div");
    tile.setAttribute("role", "button");
    tile.tabIndex = 0;
    container.append(tile);
    expect(isNativeControlEvent(click(tile), tile)).toBe(false);
    expect(isNativeControlEvent(click(tile))).toBe(true);

    // 模拟 ha-control-slider 内部：只有 div，没有 button/input（标签匹配不依赖元素是否已升级）
    const slider = document.createElement("ha-control-slider");
    const handle = document.createElement("div");
    slider.append(handle);
    container.append(slider);
    expect(isNativeControlEvent(click(handle))).toBe(true);
    const nested = document.createElement("button");
    tile.append(nested);
    expect(isNativeControlEvent(click(nested), tile)).toBe(true);
  });

  it("renders ha-switch when HA provides it and forwards change events", () => {
    class FakeSwitch extends HTMLElement {
      checked = false;
      label = "";
    }
    customElements.define("ha-switch", FakeSwitch);
    const values: boolean[] = [];
    const container = mount(renderToggle({ checked: true, label: "主灯", onLabel: "开启", offLabel: "关闭", onChange: (checked) => values.push(checked) }));
    const toggle = container.querySelector("ha-switch")! as InstanceType<typeof FakeSwitch>;
    expect(toggle.checked).toBe(true);
    expect(toggle.getAttribute("aria-label")).toBe("主灯");
    expect(container.querySelector("button")).toBeNull();
    toggle.checked = false;
    toggle.dispatchEvent(new CustomEvent("change", { bubbles: true, composed: true }));
    expect(values).toEqual([false]);
  });

  it("renders ha-control-slider / ha-selector and forwards value-changed events", () => {
    class FakeSlider extends HTMLElement {
      value?: number;
      label = "";
      mode = "";
    }
    class FakeSelector extends HTMLElement {
      selector: unknown;
      value: unknown;
      hass: unknown;
    }
    customElements.define("ha-control-slider", FakeSlider);
    customElements.define("ha-selector", FakeSelector);
    const sliderValues: number[] = [];
    const selectValues: string[] = [];
    const container = mount(renderSlider({ min: 0, max: 100, step: 1, value: 40, label: "亮度", onChange: (value) => sliderValues.push(value) }));
    const slider = container.querySelector("ha-control-slider")! as InstanceType<typeof FakeSlider>;
    expect(slider.value).toBe(40);
    expect(slider.getAttribute("mode")).toBe("start");
    slider.value = 72;
    slider.dispatchEvent(new CustomEvent("value-changed", { detail: { value: 72 }, bubbles: true, composed: true }));
    expect(sliderValues).toEqual([72]);

    const ha = hass({});
    const selectContainer = mount(
      renderSelect({ hass: ha, label: "效果", options: ["阅读", "夜读"], value: "夜读", onChange: (value) => selectValues.push(value) })
    );
    const selector = selectContainer.querySelector("ha-selector")! as InstanceType<typeof FakeSelector>;
    expect(selector.selector).toEqual({ select: { options: ["阅读", "夜读"], mode: "dropdown" } });
    expect(selector.value).toBe("夜读");
    selector.value = "阅读";
    selector.dispatchEvent(new CustomEvent("value-changed", { detail: { value: "阅读" }, bubbles: true, composed: true }));
    expect(selectValues).toEqual(["阅读"]);
    document.body.replaceChildren();
  });
});
