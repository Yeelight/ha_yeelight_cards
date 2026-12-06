import { html, type TemplateResult } from "lit";
import type { HomeAssistant } from "./types";

/**
 * HA 原生控件封装。2026.10 前端里 ha-switch / ha-control-slider / ha-selector / ha-button
 * 都会随 Lovelace 面板一起加载；这里仍保留 HTML 回退，保证旧版本 HA、测试宿主与无
 * 自定义元素定义的环境不会出现空白控件。
 */

// 这些元素内部可能是 div 结构（如 ha-control-slider 的拖块），composedPath 里没有
// button/input，所以必须按宿主标签名识别，否则拖滑杆会同时触发卡面 tap 动作。
const NATIVE_CONTROL_TAGS = new Set([
  "ha-switch",
  "ha-slider",
  "ha-control-slider",
  "ha-control-button",
  "ha-control-button-group",
  "ha-control-select",
  "ha-selector",
  "ha-button",
  "ha-icon-button",
  "ha-outlined-icon-button",
  "ha-input",
  "ha-textfield",
  "ha-form",
  "ha-entity-toggle",
  "wa-switch",
  "wa-slider",
  "wa-button",
  "wa-select",
  "wa-input",
  "wa-dropdown"
]);
const NATIVE_CONTROL_SELECTOR = "button,input,select,textarea,a,[role='button'],[role='slider'],[role='switch'],[role='option'],[role='combobox']";

/**
 * 判断事件是否发生在原生/自定义控件内。boundary 之前的路径若命中控件标签或交互 role 即视为控件事件；
 * 磁贴自身带 role=button，磁贴处理器把磁贴元素作为 boundary 传入，就只会识别磁贴内部的控件。
 */
export function isNativeControlEvent(event: Event, boundary?: Element): boolean {
  const path = typeof event.composedPath === "function" ? event.composedPath() : [];
  for (const item of path) {
    if (boundary && item === boundary) {
      return false;
    }
    if (item instanceof Element && (NATIVE_CONTROL_TAGS.has(item.localName) || item.matches(NATIVE_CONTROL_SELECTOR))) {
      return true;
    }
  }
  return false;
}

export function hasHaElement(tag: string): boolean {
  return Boolean(customElements.get(tag));
}

export type ToggleOptions = {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onLabel: string;
  offLabel: string;
  onChange: (checked: boolean, event: Event) => void;
};

export function renderToggle(options: ToggleOptions): TemplateResult {
  if (hasHaElement("ha-switch")) {
    return html`<ha-switch
      class="control-toggle"
      .checked=${options.checked}
      .disabled=${options.disabled ?? false}
      aria-label=${options.label}
      @change=${(event: Event) => options.onChange((event.target as HTMLInputElement).checked, event)}
    ></ha-switch>`;
  }
  return html`<button class="text control-toggle" type="button" aria-pressed=${options.checked ? "true" : "false"} aria-label=${options.label} ?disabled=${options.disabled} @click=${(event: Event) => options.onChange(!options.checked, event)}>
    ${options.checked ? options.offLabel : options.onLabel}
  </button>`;
}

export type SliderOptions = {
  min: number;
  max: number;
  step: number;
  value: number;
  label: string;
  disabled?: boolean;
  onChange: (value: number, event: Event) => void;
};

export function renderSlider(options: SliderOptions): TemplateResult {
  if (options.max <= options.min) {
    return html``;
  }
  if (hasHaElement("ha-control-slider")) {
    return html`<ha-control-slider
      class="control-slider"
      mode="start"
      .min=${options.min}
      .max=${options.max}
      .step=${options.step}
      .value=${options.value}
      .disabled=${options.disabled ?? false}
      aria-label=${options.label}
      @value-changed=${(event: CustomEvent<unknown>) => options.onChange(Number((event.detail as { value?: unknown })?.value), event)}
    ></ha-control-slider>`;
  }
  return html`<input
    class="control-slider"
    type="range"
    min=${options.min}
    max=${options.max}
    step=${options.step}
    .value=${String(options.value)}
    aria-label=${options.label}
    ?disabled=${options.disabled}
    @change=${(event: Event) => options.onChange(Number((event.target as HTMLInputElement).value), event)}
  />`;
}

export type SelectOptions = {
  hass: HomeAssistant | undefined;
  label: string;
  options: string[];
  value: string;
  disabled?: boolean;
  onChange: (value: string, event: Event) => void;
};

export function renderSelect(options: SelectOptions): TemplateResult {
  if (!options.options.length) {
    return html``;
  }
  if (hasHaElement("ha-selector")) {
    return html`<ha-selector
      class="control-select"
      .hass=${options.hass}
      .selector=${{ select: { options: options.options, mode: "dropdown" } }}
      .value=${options.value}
      .label=${options.label}
      .disabled=${options.disabled ?? false}
      @value-changed=${(event: CustomEvent<unknown>) => options.onChange(String((event.detail as { value?: unknown })?.value ?? ""), event)}
    ></ha-selector>`;
  }
  return html`<label class="control-select-fallback">
    <span class="subtitle">${options.label}</span>
    <select aria-label=${options.label} ?disabled=${options.disabled} @change=${(event: Event) => options.onChange((event.target as HTMLSelectElement).value, event)}>
      ${options.options.map((option) => html`<option value=${option} ?selected=${option === options.value}>${option}</option>`)}
    </select>
  </label>`;
}

export type ActionButtonOptions = {
  label: string;
  onClick: (event: Event) => void;
};

export function renderActionButton(options: ActionButtonOptions): TemplateResult {
  if (hasHaElement("ha-button")) {
    return html`<ha-button class="control-action" size="small" variant="brand" appearance="filled" @click=${options.onClick}>${options.label}</ha-button>`;
  }
  return html`<button class="text control-action" type="button" @click=${options.onClick}>${options.label}</button>`;
}
