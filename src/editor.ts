import { LitElement, css, html, type TemplateResult } from "lit";
import { definitionForType } from "./cards/definitions";
import { normalizeConfig } from "./config";
import { localize } from "./i18n";
import type { CardDefinition, HomeAssistant, YeelightCardConfig } from "./types";

type FormValue = Record<string, unknown>;
type FormSchema = Array<Record<string, unknown>>;

export class YeelightCardEditor extends LitElement {
  static override styles = css`
    :host{display:block}.editor{display:grid;gap:12px;color:var(--primary-text-color)}.title{display:flex;align-items:center;gap:10px;min-width:0;font-size:16px;font-weight:500;line-height:1.3}.title ha-icon{color:var(--primary-color);--mdc-icon-size:22px}.hint,.native-loading{color:var(--secondary-text-color);font-size:13px;line-height:1.5}ha-form{display:block}
  `;

  cardType?: string;
  private config?: YeelightCardConfig;
  private _hass?: HomeAssistant;
  private waitingForHaForm = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.ensureHaForm();
  }

  set hass(hass: HomeAssistant | undefined) {
    this._hass = hass;
    this.requestUpdate();
  }

  setConfig(config: unknown): void {
    this.config = normalizeConfig(config, this.cardType);
    this.requestUpdate();
  }

  protected override render(): TemplateResult {
    const config = this.config;
    const definition = definitionForType(config?.type ?? this.cardType);
    if (!definition) {
      return html`<div class="editor"><div class="native-loading">${localize(this._hass, "editor.loading_native")}</div></div>`;
    }
    const normalized = config ?? normalizeConfig({ type: definition.type }, definition.type);

    return html`
      <div class="editor">
        <div class="title">
          <ha-icon .icon=${definition.icon}></ha-icon>
          <span>${localize(this._hass, definition.nameKey)}</span>
        </div>
        <div class="hint">${localize(this._hass, "editor.primary_helper")}</div>
        ${this.renderNativeForm(normalized, definition)}
      </div>
    `;
  }

  private ensureHaForm(): void {
    loadHaComponents();
    if (customElements.get("ha-form") || this.waitingForHaForm) {
      return;
    }
    this.waitingForHaForm = true;
    void customElements.whenDefined("ha-form").then(() => {
      this.waitingForHaForm = false;
      if (this.isConnected) {
        this.requestUpdate();
      }
    });
  }

  private renderNativeForm(config: YeelightCardConfig, definition: CardDefinition): TemplateResult {
    const showDiagnosticsField = definition.kind === "device";
    const displayToggles: Array<Record<string, unknown>> = [
      selectField(this._hass, "icon_type", ["icon", "entity-picture", "none"]),
      booleanField("show_name"),
      booleanField("show_state"),
      booleanField("show_controls"),
      booleanField("state_color"),
      booleanField("show_history")
    ];
    if (showDiagnosticsField) {
      displayToggles.push(booleanField("show_diagnostics"));
    }

    const schema: FormSchema = [
      { name: "entity", selector: { entity: { domain: definition.domains } } },
      { name: "name", selector: { entity_name: {} }, context: { entity: "entity" } },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "title", selector: { text: {} } },
          { name: "theme", selector: { theme: {} } },
          { name: "columns", selector: { number: { min: 1, max: 6, mode: "box" } } }
        ]
      },
      { name: "entities", selector: { entity: { domain: definition.relatedDomains, multiple: true } } },
      {
        type: "expandable",
        title: localize(this._hass, "editor.appearance_group"),
        schema: [
          {
            type: "grid",
            name: "",
            schema: [
              { name: "icon", selector: { icon: {} }, context: { icon_entity: "entity" } },
              { name: "icon_height", selector: { text: { suffix: "px" } } },
              { name: "color", selector: { ui_color: {} } },
              selectField(this._hass, "icon_shape", ["circle", "square", "rounded"])
            ]
          },
          {
            type: "grid",
            name: "",
            schema: [
              selectField(this._hass, "layout", ["default", "compact", "horizontal"]),
              selectField(this._hass, "content_layout", ["horizontal", "vertical"]),
              selectField(this._hass, "appearance", ["default", "filled", "tonal", "plain"]),
              booleanField("fill_container")
            ]
          }
        ]
      },
      {
        type: "expandable",
        title: localize(this._hass, "editor.display"),
        schema: [
          {
            type: "grid",
            name: "",
            schema: [
              selectField(this._hass, "primary_info", ["name", "state"]),
              selectField(this._hass, "secondary_info", ["state", "entity-id", "last-changed", "area", "none"]),
              multiSelectField(this._hass, "state_content", ["state", "last-changed", "last-updated", "brightness", "color-temp", "effect"])
            ]
          },
          { type: "grid", name: "", schema: displayToggles }
        ]
      },
      {
        type: "expandable",
        title: localize(this._hass, "editor.actions"),
        schema: [
          actionField("tap_action", "more-info"),
          actionField("icon_tap_action", "more-info"),
          actionField("hold_action", "none"),
          actionField("icon_hold_action", "none"),
          actionField("double_tap_action", "none"),
          actionField("icon_double_tap_action", "none")
        ]
      }
    ];

    const fields: Array<keyof YeelightCardConfig> = [
      "entity",
      "entities",
      "title",
      "name",
      "icon",
      "icon_height",
      "color",
      "theme",
      "columns",
      "icon_shape",
      "layout",
      "content_layout",
      "fill_container",
      "primary_info",
      "secondary_info",
      "state_content",
      "icon_type",
      "show_name",
      "show_state",
      "show_controls",
      "show_history",
      ...(showDiagnosticsField ? (["show_diagnostics"] as const) : []),
      "state_color",
      "appearance",
      "tap_action",
      "icon_tap_action",
      "hold_action",
      "icon_hold_action",
      "double_tap_action",
      "icon_double_tap_action"
    ];

    return this.renderHaForm(
      buildFormData(config, fields),
      schema,
      (event) => this.patchConfig((event.detail.value ?? {}) as Record<string, unknown>, fields),
      (schemaItem) => localize(this._hass, `editor.${schemaItem.name}`),
      (schemaItem) => {
        if (schemaItem.name === "entity") return localize(this._hass, "editor.entity_helper");
        if (schemaItem.name === "entities") return localize(this._hass, "editor.entities_helper");
        if (schemaItem.name === "name") return localize(this._hass, "editor.name_helper");
        if (schemaItem.name === "show_history") return localize(this._hass, "editor.show_history_helper");
        if (schemaItem.name === "show_diagnostics") return localize(this._hass, "editor.show_diagnostics_helper");
        return "";
      }
    );
  }

  private renderHaForm(data: FormValue, schema: FormSchema, onChange: (event: CustomEvent) => void, computeLabel: (schema: Record<string, unknown>) => string, computeHelper: (schema: Record<string, unknown>) => string = () => ""): TemplateResult {
    if (customElements.get("ha-form")) {
      return html`<ha-form .hass=${this._hass} .data=${data} .schema=${schema} .computeLabel=${computeLabel} .computeHelper=${computeHelper} @value-changed=${onChange}></ha-form>`;
    }
    return html`<div class="native-loading">${localize(this._hass, "editor.loading_native")}</div>`;
  }

  private patchConfig(rawValue: Record<string, unknown>, managedFields: Array<keyof YeelightCardConfig>): void {
    const cleaned = cleanPatch(rawValue);
    const next: Record<string, unknown> = { ...this.config, type: this.config?.type ?? this.cardType };
    const managed = new Set<string>(managedFields as string[]);

    // 对表单托管字段，以 ha-form 发出的最新 value 为准：省略或置空的键必须真正删除，不能被旧 config 复活。
    for (const key of managed) {
      if (key in cleaned && cleaned[key] !== undefined) {
        next[key] = cleaned[key];
      } else {
        delete next[key];
      }
    }

    // 允许直接透传兼容字段（例如测试或外部传入的非托管字段）
    for (const [key, value] of Object.entries(cleaned)) {
      if (!managed.has(key) && value !== undefined) {
        next[key] = value;
      }
    }

    // 保留原 YAML entities 对象条目（{ entity, name }），避免经过 multiple entity selector 后丢掉自定义名称。
    if (Array.isArray(next.entities)) {
      next.entities = mergePreservedEntityObjects(next.entities, this.config?.entities);
    }

    // 规范字段被编辑时清理对应旧别名，避免 hide_state/vertical/show_icon 盖掉新值。
    if ("show_state" in cleaned && !("hide_state" in cleaned)) {
      delete next.hide_state;
    }
    if ("content_layout" in cleaned && !("vertical" in cleaned)) {
      delete next.vertical;
    }
    if ("icon_type" in cleaned && !("show_icon" in cleaned) && !("show_entity_picture" in cleaned)) {
      delete next.show_icon;
      delete next.show_entity_picture;
    }

    this.config = normalizeConfig(next, this.cardType);
    this.requestUpdate();
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
}

function buildFormData(config: YeelightCardConfig, keys: Array<keyof YeelightCardConfig>): FormValue {
  const data: FormValue = {};
  for (const key of keys) {
    let value: unknown = config[key];
    if (key === "entities" && Array.isArray(config.entities)) {
      value = config.entities.map((item) => (typeof item === "string" ? item : item.entity));
    } else if (key === "show_state") {
      value = config.show_state && !config.hide_state;
    } else if (key === "content_layout") {
      value = config.vertical ? "vertical" : config.content_layout;
    } else if (key === "icon_type") {
      value = !config.show_icon ? "none" : config.show_entity_picture ? "entity-picture" : config.icon_type;
    }
    if (value !== undefined) {
      data[key] = value;
    }
  }
  return data;
}

function mergePreservedEntityObjects(incoming: unknown[], previous: YeelightCardConfig["entities"]): unknown[] {
  const previousObjects = new Map<string, { entity: string; name?: string }>();
  for (const item of previous ?? []) {
    if (typeof item === "object" && item?.entity) {
      previousObjects.set(item.entity, item);
    }
  }
  return incoming.map((item) => {
    if (typeof item === "string") {
      return previousObjects.get(item) ?? item;
    }
    return item;
  });
}

function booleanField(name: string): Record<string, unknown> {
  return { name, selector: { boolean: {} } };
}

function actionField(name: string, defaultAction: string): Record<string, unknown> {
  return {
    name,
    selector: {
      ui_action: {
        actions: ["more-info", "toggle", "call-service", "perform-action", "navigate", "url", "none"],
        default_action: defaultAction
      }
    }
  };
}

function selectField(hass: HomeAssistant | undefined, name: string, values: string[]): Record<string, unknown> {
  return {
    name,
    selector: {
      select: {
        mode: "dropdown",
        options: values.map((value) => ({ value, label: localize(hass, `option.${value}`) }))
      }
    }
  };
}

function multiSelectField(hass: HomeAssistant | undefined, name: string, values: string[]): Record<string, unknown> {
  return {
    name,
    selector: {
      select: {
        multiple: true,
        mode: "dropdown",
        options: values.map((value) => ({ value, label: localize(hass, `option.${value}`) }))
      }
    }
  };
}

function cleanPatch(patch: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(patch)) {
    if (item === "" || item === null || item === undefined) {
      result[key] = undefined;
    } else if (Array.isArray(item) && item.length === 0) {
      result[key] = undefined;
    } else {
      result[key] = item;
    }
  }
  return result;
}

function loadHaComponents(): void {
  if (!customElements.get("ha-form")) {
    void window.loadCardHelpers?.().catch(() => undefined);
    (customElements.get("hui-tile-card") as { getConfigElement?: () => unknown } | undefined)?.getConfigElement?.();
  }
}
