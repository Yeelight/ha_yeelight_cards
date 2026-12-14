import { html, nothing, type TemplateResult } from "lit";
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
  onChange: (checked: boolean, event: Event, rollback: () => void) => void;
};

export function renderToggle(options: ToggleOptions): TemplateResult {
  if (hasHaElement("ha-switch")) {
    return html`<ha-switch
      class="control-toggle"
      .checked=${options.checked}
      .disabled=${options.disabled ?? false}
      aria-label=${options.label}
      @change=${(event: Event) => {
        const target = event.target as HTMLElement & { checked: boolean };
        const prev = options.checked;
        options.onChange(Boolean(target.checked), event, () => {
          target.checked = prev;
        });
      }}
    ></ha-switch>`;
  }
  return html`<button class="text control-toggle" type="button" aria-pressed=${options.checked ? "true" : "false"} aria-label=${options.label} ?disabled=${options.disabled} @click=${(event: Event) => options.onChange(!options.checked, event, () => undefined)}>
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
  onChange: (value: number, event: Event, rollback: () => void) => void;
};

export function renderSlider(options: SliderOptions): TemplateResult {
  if (options.max <= options.min) {
    return html``;
  }
  const step = Number.isFinite(options.step) && options.step > 0 ? options.step : 1;
  if (hasHaElement("ha-control-slider")) {
    return html`<ha-control-slider
      class="control-slider"
      mode="start"
      .min=${options.min}
      .max=${options.max}
      .step=${step}
      .value=${options.value}
      .disabled=${options.disabled ?? false}
      aria-label=${options.label}
      @value-changed=${(event: CustomEvent<unknown>) => {
        const raw = (event.detail as { value?: unknown })?.value;
        const next = Number(raw);
        if (raw === "" || raw === null || raw === undefined || !Number.isFinite(next)) {
          return;
        }
        const target = event.target as HTMLElement & { value?: number };
        const prev = options.value;
        options.onChange(next, event, () => {
          target.value = prev;
        });
      }}
    ></ha-control-slider>`;
  }
  return html`<input
    class="control-slider"
    type="range"
    min=${options.min}
    max=${options.max}
    step=${step}
    .value=${String(options.value)}
    aria-label=${options.label}
    ?disabled=${options.disabled}
    @change=${(event: Event) => {
      const target = event.target as HTMLInputElement;
      const raw = target.value.trim();
      const next = Number(raw);
      if (!raw || !Number.isFinite(next)) {
        target.value = String(options.value);
        return;
      }
      const prev = options.value;
      options.onChange(next, event, () => {
        target.value = String(prev);
      });
    }}
  />`;
}

export type SelectOptions = {
  hass: HomeAssistant | undefined;
  label: string;
  options: string[];
  value: string;
  placeholder?: string;
  disabled?: boolean;
  onChange: (value: string, event: Event, rollback: () => void) => void;
};

export function renderSelect(options: SelectOptions): TemplateResult {
  if (!options.options.length) {
    return html``;
  }
  const hasValidValue = Boolean(options.value && options.options.includes(options.value));
  const currentValue = hasValidValue ? options.value : "";
  if (hasHaElement("ha-selector")) {
    return html`<ha-selector
      class="control-select"
      .hass=${options.hass}
      .selector=${{ select: { options: options.options, mode: "dropdown" } }}
      .value=${currentValue || undefined}
      .label=${options.label}
      .disabled=${options.disabled ?? false}
      @value-changed=${(event: CustomEvent<unknown>) => {
        const next = String((event.detail as { value?: unknown })?.value ?? "").trim();
        if (!next) {
          return;
        }
        const target = event.target as HTMLElement & { value?: unknown };
        const prev = currentValue || undefined;
        options.onChange(next, event, () => {
          target.value = prev;
        });
      }}
    ></ha-selector>`;
  }
  return html`<label class="control-select-fallback">
    <span class="subtitle">${options.label}</span>
    <select
      aria-label=${options.label}
      .value=${currentValue}
      ?disabled=${options.disabled}
      @change=${(event: Event) => {
        const target = event.target as HTMLSelectElement;
        const next = target.value.trim();
        if (!next) {
          return;
        }
        const prev = currentValue;
        options.onChange(next, event, () => {
          target.value = prev;
        });
      }}
    >
      ${!hasValidValue && options.placeholder ? html`<option value="" disabled ?selected=${!hasValidValue}>${options.placeholder}</option>` : nothing}
      ${options.options.map((option) => html`<option value=${option} ?selected=${option === currentValue}>${option}</option>`)}
    </select>
  </label>`;
}

export type ColorPickerOptions = {
  value: string;
  label: string;
  disabled?: boolean;
  onChange: (hex: string, event: Event, rollback: () => void) => void;
};

export function renderColorPicker(options: ColorPickerOptions): TemplateResult {
  return html`<input
    class="control-color"
    type="color"
    .value=${options.value}
    aria-label=${options.label}
    title=${options.label}
    ?disabled=${options.disabled}
    @change=${(event: Event) => {
      const target = event.target as HTMLInputElement;
      const next = target.value;
      if (!/^#[0-9a-f]{6}$/i.test(next)) {
        return;
      }
      const prev = options.value;
      options.onChange(next, event, () => {
        target.value = prev;
      });
    }}
  />`;
}

export type ActionButtonOptions = {
  label: string;
  disabled?: boolean;
  onClick: (event: Event) => void;
};

export function renderActionButton(options: ActionButtonOptions): TemplateResult {
  if (hasHaElement("ha-button")) {
    return html`<ha-button class="control-action" size="small" variant="brand" appearance="filled" ?disabled=${options.disabled} @click=${options.onClick}>${options.label}</ha-button>`;
  }
  return html`<button class="text control-action" type="button" ?disabled=${options.disabled} @click=${options.onClick}>${options.label}</button>`;
}
