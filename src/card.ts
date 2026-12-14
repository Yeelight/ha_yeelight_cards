import { LitElement, html, nothing, type PropertyValueMap, type TemplateResult } from "lit";
import { cardStyles } from "./styles";
import { executeDomainAction, fireMoreInfo, resolvedActionName, runLovelaceAction } from "./actions";
import { CARD_BY_KIND } from "./cards/definitions";
import { normalizeConfig, stubConfig } from "./config";
import { domainText, localize, relativeTime } from "./i18n";
import { findEntity, normalizeEntity, numberAttr, stateLabel, stringArrayAttr } from "./entity";
import { relatedRank, resolveTileHeading, supportsRelatedKind, tileStateLabel } from "./experience";
import { createEditorElement } from "./editor-element";
import { gridOptions, iconStyle, resolveAccentColor } from "./layout";
import {
  areaNameForEntity,
  categoryRank,
  deviceForEntity,
  deviceModel,
  entityCategory,
  isHiddenEntity,
  isYeelightProEntity,
  loadRegistryIndex,
  registryDeviceId,
  registryEntitiesForDevice,
  type EntityCategory,
  type RegistryIndex
} from "./registry";
import { historyRangeLabel, loadHistorySeries, renderSparkline, type HistoryResult, type HistorySeries } from "./history";
import { isNativeControlEvent, renderActionButton, renderColorPicker, renderSelect, renderSlider, renderToggle } from "./controls";
import type { CardDefinition, CardKind, EntityNameConfig, HomeAssistant, NormalizedEntity, StateContent, YeelightCardConfig } from "./types";

const HISTORY_REFRESH_MS = 15 * 60 * 1000;
const BRIGHTNESS_COLOR_MODES = new Set(["brightness", "color_temp", "ct", "hs", "xy", "rgb", "rgbw", "rgbww"]);
const COLOR_TEMP_MODES = new Set(["color_temp", "ct"]);
const COLOR_MODES = new Set(["hs", "xy", "rgb", "rgbw", "rgbww"]);
const DANGER_HEALTH_CLASSES = new Set(["problem", "tamper", "smoke", "gas", "carbon_monoxide", "moisture", "safety"]);
const WARN_HEALTH_CLASSES = new Set(["battery", "update", "heat", "cold", "vibration"]);

export function createCardClass(kind: CardKind): typeof YeelightBaseCard {
  const definition = CARD_BY_KIND[kind];
  return class extends YeelightBaseCard {
    static getConfigElement(): HTMLElement {
      return createEditorElement(definition);
    }

    static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
      return stubConfig(definition.type, findEntity(hass, definition.domains));
    }

    protected override definition = definition;
  };
}

export class YeelightBaseCard extends LitElement {
  static override styles = cardStyles;
  protected definition: CardDefinition = CARD_BY_KIND.device;
  protected config?: YeelightCardConfig;
  private error = "";
  private registryIndex?: RegistryIndex;
  private registryRequest = 0;
  private history: HistoryResult = new Map();
  private historyKey = "";
  private historyTimer?: number;
  private tapTimer?: number;
  private iconTapTimer?: number;
  private inFlight = new Set<string>();
  private appliedCardProps = new Set<string>();

  setConfig(config: unknown): void {
    this.config = normalizeConfig(config, this.definition.type);
    this.error = "";
    this.clearTapTimer();
    this.clearIconTapTimer();
    this.clearHistoryTimer();
    this.historyKey = "";
    this.history = new Map();
    this.inFlight.clear();
    this.requestUpdate();
  }

  set hass(value: HomeAssistant | undefined) {
    this._hass = value;
    this.loadRegistry();
    this.requestUpdate();
  }

  get hass(): HomeAssistant | undefined {
    return this._hass;
  }

  private _hass?: HomeAssistant;

  override connectedCallback(): void {
    super.connectedCallback();
    this.loadRegistry();
    if (this.config && this._hass) {
      this.scheduleHistory();
      this.requestUpdate();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.clearTapTimer();
    this.clearIconTapTimer();
    this.clearHistoryTimer();
    this.historyKey = "";
  }

  getCardSize(): number {
    return this.definition.kind === "device" ? 3 : 2;
  }

  getGridOptions(): Record<string, number | "auto"> {
    return gridOptions(this.definition.kind, this.config);
  }

  protected override updated(changed: PropertyValueMap<this> | Map<PropertyKey, unknown>): void {
    super.updated(changed);
    this.applyCardThemeAndColor();
    this.scheduleHistory();
  }

  protected override render(): TemplateResult {
    const config = this.config;
    if (!config?.entity) {
      return html`<ha-card><div class="card"><div class="empty">${localize(this.hass, "empty.select_entity")}</div></div></ha-card>`;
    }
    const entity = normalizeEntity(this.hass, config.entity);
    if (!entity) {
      return html`<ha-card><div class="card"><div class="empty">${localize(this.hass, "empty.entity_unavailable", { entity: config.entity })}</div></div></ha-card>`;
    }
    const pro = isYeelightProEntity(this.registryIndex, entity.entityId);
    const active = entity.state === "on" || entity.state === "open" || entity.domain === "scene";
    const fill = config.fill_container || typeof config.grid_options?.rows === "number";
    const surfaceInteractive = resolvedActionName(config, "tap") !== "none";
    const classes = [
      "card",
      config.layout === "compact" ? "compact" : "",
      config.layout === "horizontal" ? "horizontal" : "",
      config.content_layout === "vertical" || config.vertical ? "vertical" : "",
      config.appearance,
      entity.domain === "light" ? "light" : "",
      pro ? "pro" : "",
      fill ? "fill" : ""
    ]
      .filter(Boolean)
      .join(" ");
    return html`
      <ha-card class=${fill ? "fill" : ""} .header=${config.title || nothing} .theme=${config.theme || nothing}>
        <div
          class=${classes}
          tabindex=${surfaceInteractive ? "0" : nothing}
          @click=${(event: MouseEvent) => this.onSurfaceClick(event, entity)}
          @dblclick=${(event: MouseEvent) => this.onSurfaceDoubleClick(event, entity)}
          @contextmenu=${(event: MouseEvent) => this.onSurfaceHold(event, entity)}
          @keydown=${(event: KeyboardEvent) => this.onSurfaceKey(event, entity)}
        >
          ${this.renderHeader(config, entity, active)}
          <div class="body">
            ${this.renderExperienceSummary(config, entity)}
            ${this.renderChips(entity, pro)}
            ${config.show_controls ? this.renderControls(entity) : nothing}
            ${this.renderHistoryBlock(config, entity)}
            ${this.renderExperienceTiles(config, entity)}
          </div>
          ${this.error ? html`<div class="error" role="status">${this.error}</div>` : nothing}
        </div>
      </ha-card>
    `;
  }

  private applyCardThemeAndColor(): void {
    const haCard = this.shadowRoot?.querySelector("ha-card") as HTMLElement | null;
    if (!haCard) {
      return;
    }
    const nextProps = new Map<string, string>();
    const themeName = this.config?.theme;
    if (themeName && themeName !== "default" && this.hass?.themes?.themes?.[themeName]) {
      const themeDef = this.hass.themes.themes[themeName];
      for (const [key, value] of Object.entries(themeDef)) {
        if (key !== "modes" && typeof value === "string") {
          nextProps.set(`--${key}`, value);
        }
      }
      const modeKey = this.hass.themes.darkMode ? "dark" : "light";
      const modeVars = themeDef.modes?.[modeKey];
      if (modeVars && typeof modeVars === "object") {
        for (const [key, value] of Object.entries(modeVars)) {
          if (typeof value === "string") {
            nextProps.set(`--${key}`, value);
          }
        }
      }
    }
    const accent = resolveAccentColor(this.config?.color);
    if (accent) {
      nextProps.set("--yc-accent", accent);
      nextProps.set("--yc-ink", accent);
    }
    for (const prevProp of this.appliedCardProps) {
      if (!nextProps.has(prevProp)) {
        haCard.style.removeProperty(prevProp);
      }
    }
    for (const [prop, value] of nextProps) {
      haCard.style.setProperty(prop, value);
    }
    this.appliedCardProps = new Set(nextProps.keys());
  }

  private renderHeader(config: YeelightCardConfig, entity: NormalizedEntity, active: boolean): TemplateResult {
    const configuredName = resolveConfiguredName(this.hass, this.registryIndex, entity, config.name);
    const rightStateVisible = config.show_state && !config.hide_state;
    const rightStateText = rightStateVisible ? this.stateText(config, entity) : "";
    const title = configuredName || (config.primary_info === "state" ? this.stateText(config, entity) : entity.name);
    const subtitle = this.subtitleText(config, entity, rightStateText);
    return html`
      <div class="header">
        ${config.show_icon && config.icon_type !== "none"
          ? html`<button
              type="button"
              class=${`icon ${config.icon_shape} ${active && config.state_color ? "active" : ""}`}
              style=${iconStyle(config)}
              aria-label=${localize(this.hass, "a11y.more_info")}
              @click=${(event: Event) => this.onIconClick(event, entity)}
              @dblclick=${(event: MouseEvent) => this.onIconDoubleClick(event, entity)}
              @contextmenu=${(event: MouseEvent) => this.onIconHold(event, entity)}
            >
              ${this.renderIcon(config, entity)}
            </button>`
          : nothing}
        <div class="heading">
          ${config.show_name ? html`<div class="title">${title}</div>` : nothing}
          ${subtitle ? html`<div class="subtitle">${subtitle}</div>` : nothing}
        </div>
        ${rightStateVisible ? html`<div class="state">${rightStateText}</div>` : nothing}
      </div>
    `;
  }

  private renderIcon(config: YeelightCardConfig, entity: NormalizedEntity): TemplateResult {
    const picture = typeof entity.attributes.entity_picture === "string" ? entity.attributes.entity_picture : "";
    if ((config.icon_type === "entity-picture" || config.show_entity_picture) && picture) {
      return html`<img class="entity-picture" alt="" src=${picture} />`;
    }
    return html`<ha-icon .icon=${config.icon || entity.icon}></ha-icon>`;
  }

  private subtitleText(config: YeelightCardConfig, entity: NormalizedEntity, rightStateText: string): string {
    const primaryShowsState = !config.name && config.show_name && config.primary_info === "state";
    const fallbackState = () => {
      const label = stateLabel(entity, this.hass);
      if (primaryShowsState) {
        return "";
      }
      if (rightStateText && (rightStateText === label || !config.state_content?.length)) {
        return "";
      }
      return label;
    };
    switch (config.secondary_info) {
      case "entity-id":
        return entity.entityId;
      case "last-changed":
        return relativeTime(this.hass, entity.lastChanged);
      case "area":
        return areaNameForEntity(this.registryIndex, entity.entityId) ?? fallbackState();
      case "none":
        return "";
      default:
        return fallbackState();
    }
  }

  /** 头部状态：按 state_content 组合「状态 · 亮度 · 色温 · 效果」，未配置时只显示状态。 */
  private stateText(config: YeelightCardConfig, entity: NormalizedEntity): string {
    const keys: StateContent[] = config.state_content?.length ? config.state_content : ["state"];
    return (
      keys
        .map((key) => stateContentPart(key, entity, this.hass))
        .filter(Boolean)
        .join(" · ") || stateLabel(entity, this.hass)
    );
  }

  private renderChips(entity: NormalizedEntity, pro: boolean): TemplateResult {
    const chips: TemplateResult[] = [
      html`<span class="chip">${localize(this.hass, this.definition.labelKey)}</span>`,
      html`<span class="chip">${entity.available ? domainText(this.hass, entity.domain) : localize(this.hass, "state.unavailable")}</span>`
    ];
    if (pro) {
      chips.push(html`<span class="chip brand">${localize(this.hass, "chip.pro")}</span>`);
    }
    if (entity.readOnly) {
      chips.push(html`<span class="chip">${localize(this.hass, "chip.read_only")}</span>`);
    }
    if (this.definition.kind === "device") {
      const model = deviceModel(this.registryIndex, entity.entityId);
      if (model) {
        chips.push(html`<span class="chip model">${model}</span>`);
      }
      const area = areaNameForEntity(this.registryIndex, entity.entityId);
      if (area) {
        chips.push(html`<span class="chip area"><ha-icon .icon=${"mdi:map-marker-outline"}></ha-icon>${area}</span>`);
      }
    }
    return html`<div class="chips">${chips}</div>`;
  }

  private renderExperienceSummary(config: YeelightCardConfig, entity: NormalizedEntity): TemplateResult {
    if (this.definition.kind === "health") {
      const related = this.relatedEntities(config, entity);
      const unavailable = [entity, ...related].filter((item) => !item.available).length;
      return html`<div class="subtitle">${unavailable ? localize(this.hass, "summary.health.issue", { count: unavailable }) : localize(this.hass, "summary.health.ok")}</div>`;
    }
    if (this.definition.kind === "room") {
      const related = this.relatedEntities(config, entity);
      const lights = [entity, ...related].filter((item) => item.domain === "light" || item.domain === "group");
      const active = lights.filter((item) => item.state === "on").length;
      return html`<div class="subtitle">${localize(this.hass, "summary.room.layers", { active, total: lights.length || 1 })}</div>`;
    }
    if (this.definition.kind === "channel") {
      return html`<div class="subtitle">${localize(this.hass, "summary.channel")}</div>`;
    }
    if (this.definition.kind === "strip") {
      return html`<div class="subtitle">${localize(this.hass, "summary.strip")}</div>`;
    }
    if (this.definition.kind === "scene") {
      return html`<div class="subtitle">${localize(this.hass, "summary.scene")}</div>`;
    }
    if (this.definition.kind === "panel") {
      return html`<div class="subtitle">${localize(this.hass, "summary.panel")}</div>`;
    }
    return html``;
  }

  private renderControls(entity: NormalizedEntity): TemplateResult {
    if (!entity.available || entity.readOnly) {
      return html``;
    }
    const entityId = entity.entityId;
    switch (entity.domain) {
      case "light":
        return html`<div class="controls">${this.renderToggleControl(entity)}${this.renderLightControls(entity)}</div>`;
      case "switch":
      case "group":
        return html`<div class="controls">${this.renderToggleControl(entity)}</div>`;
      case "fan":
        return html`<div class="controls">
          ${this.renderToggleControl(entity)}
          ${renderSlider({
            min: 0,
            max: 100,
            step: 1,
            value: Number(entity.attributes.percentage ?? 0),
            label: localize(this.hass, "a11y.percentage_of", { entity: entity.name }),
            onChange: (value, event, rollback) => void this.run(event, entityId, "percentage", value, rollback)
          })}
        </div>`;
      case "button":
        return html`<div class="controls">${renderActionButton({ label: localize(this.hass, "action.press"), onClick: (event) => void this.run(event, entityId, "press") })}</div>`;
      case "scene":
        return html`<div class="controls">${renderActionButton({ label: localize(this.hass, "action.activate"), onClick: (event) => void this.run(event, entityId, "scene") })}</div>`;
      case "select":
        return html`<div class="controls">${this.renderOptionSelect(localize(this.hass, "control.option"), entity, "option", stringArrayAttr(entity.attributes, "options"), entity.state)}</div>`;
      case "number":
        return this.renderNumber(entity);
      default:
        return html``;
    }
  }

  private renderToggleControl(entity: NormalizedEntity): TemplateResult {
    return renderToggle({
      checked: entity.state === "on",
      label: localize(this.hass, "a11y.toggle_entity", { entity: entity.name }),
      onLabel: localize(this.hass, "action.turn_on"),
      offLabel: localize(this.hass, "action.turn_off"),
      onChange: (checked, event, rollback) => void this.run(event, entity.entityId, checked ? "turn_on" : "turn_off", undefined, rollback)
    });
  }

  private renderLightControls(entity: NormalizedEntity): TemplateResult {
    const brightness = numberAttr(entity.attributes, "brightness");
    const value = entity.state === "on" && brightness !== undefined ? Math.round((brightness / 255) * 100) : 0;
    const effectList = stringArrayAttr(entity.attributes, "effect_list");
    const currentEffect = typeof entity.attributes.effect === "string" ? entity.attributes.effect : "";
    const colorTemp = supportsColorTemp(entity) ? colorTempBounds(entity) : undefined;
    const colorHex = supportsColor(entity) ? rgbHexFromAttributes(entity.attributes) : undefined;
    return html`
      ${supportsBrightness(entity)
        ? renderSlider({
            min: 0,
            max: 100,
            step: 1,
            value,
            label: localize(this.hass, "a11y.brightness_of", { entity: entity.name }),
            onChange: (next, event, rollback) => void this.run(event, entity.entityId, next <= 0 ? "turn_off" : "brightness", next, rollback)
          })
        : nothing}
      ${colorTemp
        ? renderSlider({
            min: colorTemp.min,
            max: colorTemp.max,
            step: 100,
            value: colorTemp.value,
            label: localize(this.hass, "a11y.color_temp_of", { entity: entity.name }),
            onChange: (next, event, rollback) => void this.run(event, entity.entityId, "color_temp", next, rollback)
          })
        : nothing}
      ${colorHex
        ? renderColorPicker({
            value: colorHex,
            label: localize(this.hass, "a11y.color_of", { entity: entity.name }),
            onChange: (next, event, rollback) => void this.run(event, entity.entityId, "rgb_color", next, rollback)
          })
        : nothing}
      ${this.renderOptionSelect(localize(this.hass, "control.effect"), entity, "effect", effectList, currentEffect)}
    `;
  }

  private renderOptionSelect(label: string, entity: NormalizedEntity, action: "option" | "effect", options: string[], value: string): TemplateResult {
    return renderSelect({
      hass: this.hass,
      label,
      options,
      value: options.includes(value) ? value : "",
      placeholder: localize(this.hass, "control.select_placeholder"),
      onChange: (next, event, rollback) => void this.run(event, entity.entityId, action, next, rollback)
    });
  }

  private renderNumber(entity: NormalizedEntity): TemplateResult {
    const min = numberAttr(entity.attributes, "min") ?? 0;
    const max = numberAttr(entity.attributes, "max") ?? 100;
    const rawStep = numberAttr(entity.attributes, "step");
    const step = rawStep !== undefined && rawStep > 0 ? rawStep : 1;
    const current = Number(entity.state);
    return html`<div class="controls">
      ${renderSlider({
        min,
        max,
        step,
        value: Number.isFinite(current) ? current : min,
        label: localize(this.hass, "a11y.value_of", { entity: entity.name }),
        onChange: (value, event, rollback) => void this.run(event, entity.entityId, "number", value, rollback)
      })}
      <span class="value">${stateLabel(entity, this.hass)}</span>
    </div>`;
  }

  private renderExperienceTiles(config: YeelightCardConfig, main: NormalizedEntity): TemplateResult {
    const entities = this.relatedEntities(config, main);
    if (!entities.length) {
      return this.renderEmptyExperience(config, main);
    }
    const configuredNames = configuredEntityNames(config);
    const cols = config.columns ? Math.max(1, Math.min(6, Math.round(config.columns))) : undefined;
    return html`<div class=${cols ? "tiles fixed-columns" : "tiles"} style=${cols ? `--yc-columns:${cols}` : ""}>
      ${entities.map((item) => this.renderTile(config, item, configuredNames.get(item.entityId)))}
    </div>`;
  }

  private renderTile(config: YeelightCardConfig, entity: NormalizedEntity, customName?: string): TemplateResult {
    const health = this.definition.kind === "health";
    const category = entityCategory(this.registryIndex, entity.entityId);
    const state = tileStateLabel(entity, this.hass);
    const series = config.show_history ? this.history.get(entity.entityId) : undefined;
    const heading = resolveTileHeading(this.hass, entity, this.definition.kind, customName);
    return html`
      <div
        class=${`tile ${entity.available ? "" : "unavailable"} ${entity.readOnly ? "readonly" : ""}`}
        role="button"
        tabindex="0"
        aria-label=${localize(this.hass, "a11y.open_entity", { entity: `${heading.title} ${state}` })}
        @click=${(event: MouseEvent) => this.onTileActivate(event, entity)}
        @keydown=${(event: KeyboardEvent) => this.onTileKey(event, entity)}
      >
        <div class="tile-head">
          ${health ? html`<span class=${`dot ${healthTone(entity)}`} aria-hidden="true"></span>` : nothing}
          <strong>${heading.title}</strong>
          ${heading.role ? html`<span class="tile-role">${heading.role}</span>` : nothing}
          ${category ? html`<span class="tag">${localize(this.hass, `category.${category}`)}</span>` : nothing}
        </div>
        <span class="tile-state">${state}</span>
        ${series ? this.renderHistory(series, entity.unit) : nothing}
        ${!health && !entity.readOnly && entity.available ? this.renderControls(entity) : nothing}
      </div>
    `;
  }

  private renderHistoryBlock(config: YeelightCardConfig, entity: NormalizedEntity): TemplateResult {
    if (!config.show_history) {
      return html``;
    }
    const series = this.history.get(entity.entityId);
    return series ? html`<div class="history">${this.renderHistory(series, entity.unit)}</div>` : html``;
  }

  private renderHistory(series: HistorySeries, unit: string | undefined): TemplateResult {
    const label = localize(this.hass, "history.range", { range: historyRangeLabel(series, unit) });
    return html`${renderSparkline(series, label)}<span class="range">${label}</span>`;
  }

  private renderEmptyExperience(config: YeelightCardConfig, main: NormalizedEntity): TemplateResult {
    if (this.definition.kind === "light") {
      return html``;
    }
    const message =
      this.definition.kind === "health"
        ? localize(this.hass, "summary.health.empty")
        : this.definition.kind === "scene" || this.definition.kind === "panel"
          ? localize(this.hass, "summary.scene.empty")
          : this.definition.kind === "strip"
            ? localize(this.hass, "summary.strip.empty")
            : localize(this.hass, "summary.device.empty");
    const showHint = this.registryIndex?.status === "unavailable" && !isYeelightProEntity(this.registryIndex, main.entityId);
    return html`<div class="empty-line">${message}${showHint ? ` · ${localize(this.hass, "summary.yeelight_pro_hint")}` : ""}</div>`;
  }

  private relatedEntities(config: YeelightCardConfig, main?: NormalizedEntity): NormalizedEntity[] {
    const kind = this.definition.kind;
    const configured = config.entities ?? [];
    const auto = this.autoRelatedEntityIds(main);
    return [...configured, ...auto]
      .map((item) => normalizeEntity(this.hass, typeof item === "string" ? item : item.entity))
      .filter((item): item is NormalizedEntity => Boolean(item && item.entityId !== main?.entityId))
      .filter((item) => supportsRelatedKind(kind, item))
      .filter(uniqueEntity)
      .filter((item) => kind !== "device" || config.show_diagnostics || this.entityCategory(item) !== "diagnostic")
      .sort(
        (left, right) =>
          categoryRank(this.entityCategory(left)) - categoryRank(this.entityCategory(right)) ||
          relatedRank(kind, left) - relatedRank(kind, right) ||
          left.name.localeCompare(right.name)
      )
      .slice(0, relatedLimit(kind));
  }

  private entityCategory(entity: NormalizedEntity): EntityCategory | undefined {
    return entityCategory(this.registryIndex, entity.entityId);
  }

  private autoRelatedEntityIds(main: NormalizedEntity | undefined): string[] {
    if (this.definition.kind === "light" || !main) {
      return [];
    }
    const deviceId = registryDeviceId(this.registryIndex, main.entityId);
    // 仅当主实体本身为 Yeelight Pro 平台且非设备卡时按 Pro 平台收敛；标准 HA / 官方 yeelight 设备放开同设备聚合。
    const proOnly = this.definition.kind !== "device" && isYeelightProEntity(this.registryIndex, main.entityId);
    return registryEntitiesForDevice(this.registryIndex, deviceId, { proOnly }).filter(
      (entityId) => entityId !== main.entityId && !isHiddenEntity(this.registryIndex, entityId)
    );
  }

  private loadRegistry(): void {
    const hass = this._hass;
    if (!this.isConnected || !hass) {
      return;
    }
    const request = ++this.registryRequest;
    loadRegistryIndex(hass).then((index) => {
      if (request === this.registryRequest && this.isConnected) {
        this.registryIndex = index;
        this.requestUpdate();
      }
    });
  }

  private scheduleHistory(): void {
    if (!this.isConnected) {
      return;
    }
    const ids = this.historyEntityIds();
    const key = ids.length && this._hass?.callWS ? ids.join("|") : "";
    if (key === this.historyKey) {
      return;
    }
    this.historyKey = key;
    this.clearHistoryTimer();
    if (!key) {
      return;
    }
    void this.refreshHistory(ids, key);
  }

  private async refreshHistory(ids: string[], expectedKey: string): Promise<void> {
    const result = await loadHistorySeries(this._hass, ids);
    if (!this.isConnected || expectedKey !== this.historyKey) {
      return;
    }
    this.history = result;
    this.requestUpdate();
    this.clearHistoryTimer();
    this.historyTimer = window.setTimeout(() => void this.refreshHistory(ids, expectedKey), HISTORY_REFRESH_MS);
  }

  private historyEntityIds(): string[] {
    const config = this.config;
    if (!config?.show_history || !config.entity) {
      return [];
    }
    const main = normalizeEntity(this.hass, config.entity);
    return [main, ...this.relatedEntities(config, main)]
      .filter((item): item is NormalizedEntity => Boolean(item && isHistoricEntity(item)))
      .map((item) => item.entityId);
  }

  private setError(message: string): void {
    if (this.error !== message) {
      this.error = message;
      this.requestUpdate();
    }
  }

  private async run(event: Event, entityId: string, action: string, value?: string | number | number[], rollback?: () => void): Promise<void> {
    event.stopPropagation();
    const lockKey = `${entityId}:${action}`;
    if (this.inFlight.has(lockKey)) {
      return;
    }
    this.inFlight.add(lockKey);
    this.setError("");
    try {
      await executeDomainAction(this.hass, entityId, action, value);
    } catch (error) {
      rollback?.();
      this.setError(formatError(error));
    } finally {
      this.inFlight.delete(lockKey);
    }
  }

  private onTileActivate(event: MouseEvent, entity: NormalizedEntity): void {
    if (isNativeControlEvent(event, event.currentTarget as Element)) {
      return;
    }
    event.stopPropagation();
    fireMoreInfo(this, entity.entityId);
  }

  private onTileKey(event: KeyboardEvent, entity: NormalizedEntity): void {
    if (isNativeControlEvent(event, event.currentTarget as Element)) {
      return;
    }
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    fireMoreInfo(this, entity.entityId);
  }

  private onIconClick(event: Event, entity: NormalizedEntity): void {
    event.stopPropagation();
    this.clearTapTimer();
    this.clearIconTapTimer();
    if (resolvedActionName(this.config, "icon_double_tap") === "none") {
      void this.runIconAction(entity, "icon_tap");
      return;
    }
    this.iconTapTimer = window.setTimeout(() => {
      this.iconTapTimer = undefined;
      void this.runIconAction(entity, "icon_tap");
    }, 220);
  }

  private onIconDoubleClick(event: MouseEvent, entity: NormalizedEntity): void {
    event.stopPropagation();
    this.clearTapTimer();
    this.clearIconTapTimer();
    if (resolvedActionName(this.config, "icon_double_tap") === "none") {
      return;
    }
    event.preventDefault();
    void this.runIconAction(entity, "icon_double_tap");
  }

  private onIconHold(event: MouseEvent, entity: NormalizedEntity): void {
    if (resolvedActionName(this.config, "icon_hold") === "none") {
      return;
    }
    event.stopPropagation();
    event.preventDefault();
    this.clearTapTimer();
    this.clearIconTapTimer();
    void this.runIconAction(entity, "icon_hold");
  }

  private onSurfaceClick(event: MouseEvent, entity: NormalizedEntity): void {
    if (isNativeControlEvent(event)) {
      return;
    }
    this.clearTapTimer();
    if (resolvedActionName(this.config, "double_tap") === "none") {
      void this.runAction(entity, "tap");
      return;
    }
    this.tapTimer = window.setTimeout(() => {
      this.tapTimer = undefined;
      void this.runAction(entity, "tap");
    }, 220);
  }

  private onSurfaceDoubleClick(event: MouseEvent, entity: NormalizedEntity): void {
    if (isNativeControlEvent(event)) {
      return;
    }
    this.clearTapTimer();
    if (resolvedActionName(this.config, "double_tap") === "none") {
      return;
    }
    event.preventDefault();
    void this.runAction(entity, "double_tap");
  }

  private onSurfaceHold(event: MouseEvent, entity: NormalizedEntity): void {
    if (isNativeControlEvent(event)) {
      return;
    }
    if (resolvedActionName(this.config, "hold") === "none") {
      return;
    }
    event.preventDefault();
    this.clearTapTimer();
    void this.runAction(entity, "hold");
  }

  private onSurfaceKey(event: KeyboardEvent, entity: NormalizedEntity): void {
    if (isNativeControlEvent(event)) {
      return;
    }
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }
    if (resolvedActionName(this.config, "tap") === "none") {
      return;
    }
    event.preventDefault();
    void this.runAction(entity, "tap");
  }

  private async runAction(entity: NormalizedEntity, trigger: "tap" | "hold" | "double_tap"): Promise<void> {
    this.setError("");
    try {
      await runLovelaceAction(this, this.hass, this.config!, entity, trigger);
    } catch (error) {
      this.setError(formatError(error));
    }
  }

  private async runIconAction(entity: NormalizedEntity, trigger: "icon_tap" | "icon_hold" | "icon_double_tap"): Promise<void> {
    this.setError("");
    try {
      await runLovelaceAction(this, this.hass, this.config!, entity, trigger);
    } catch (error) {
      this.setError(formatError(error));
    }
  }

  private clearTapTimer(): void {
    if (this.tapTimer !== undefined) {
      window.clearTimeout(this.tapTimer);
      this.tapTimer = undefined;
    }
  }

  private clearIconTapTimer(): void {
    if (this.iconTapTimer !== undefined) {
      window.clearTimeout(this.iconTapTimer);
      this.iconTapTimer = undefined;
    }
  }

  private clearHistoryTimer(): void {
    if (this.historyTimer !== undefined) {
      window.clearTimeout(this.historyTimer);
      this.historyTimer = undefined;
    }
  }
}

function configuredEntityNames(config: YeelightCardConfig): Map<string, string> {
  const map = new Map<string, string>();
  for (const item of config.entities ?? []) {
    if (typeof item === "object" && item.entity && item.name) {
      map.set(item.entity, item.name);
    }
  }
  return map;
}

function resolveConfiguredName(
  hass: HomeAssistant | undefined,
  registryIndex: RegistryIndex | undefined,
  entity: NormalizedEntity,
  nameConfig: EntityNameConfig | undefined
): string {
  if (!nameConfig) {
    return "";
  }
  if (typeof nameConfig === "string") {
    return nameConfig;
  }
  const stateObj = hass?.states?.[entity.entityId];
  if (stateObj && typeof hass?.formatEntityName === "function") {
    try {
      const formatted = hass.formatEntityName(stateObj, nameConfig);
      if (typeof formatted === "string" && formatted.trim()) {
        return formatted.trim();
      }
    } catch {
      // fall through to local formatting
    }
  }
  const parts = Array.isArray(nameConfig) ? nameConfig : [nameConfig];
  const device = deviceForEntity(registryIndex, entity.entityId);
  const area = areaNameForEntity(registryIndex, entity.entityId);
  return parts
    .map((part) => {
      if (typeof part === "string") return part;
      if (part.type === "text") return part.text ?? "";
      if (part.type === "entity") return entity.name;
      if (part.type === "device") return String(device?.name_by_user || device?.name || entity.name);
      if (part.type === "area") return area ?? "";
      return "";
    })
    .map((item) => item.trim())
    .filter(Boolean)
    .join(" ");
}

function formatError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (error && typeof error === "object" && "message" in error && typeof (error as { message?: unknown }).message === "string") {
    return (error as { message: string }).message;
  }
  return String(error);
}

function uniqueEntity(entity: NormalizedEntity, index: number, entities: NormalizedEntity[]): boolean {
  return entities.findIndex((item) => item.entityId === entity.entityId) === index;
}

function relatedLimit(kind: CardKind): number {
  return kind === "device" ? 8 : kind === "health" ? 4 : 5;
}

function supportsBrightness(entity: NormalizedEntity): boolean {
  if (numberAttr(entity.attributes, "brightness") !== undefined) {
    return true;
  }
  const modes = stringArrayAttr(entity.attributes, "supported_color_modes");
  return modes.length > 0 && modes.some((mode) => BRIGHTNESS_COLOR_MODES.has(mode));
}

function supportsColorTemp(entity: NormalizedEntity): boolean {
  if (numberAttr(entity.attributes, "color_temp_kelvin") !== undefined) {
    return true;
  }
  const modes = stringArrayAttr(entity.attributes, "supported_color_modes");
  return modes.some((mode) => COLOR_TEMP_MODES.has(mode));
}

function colorTempBounds(entity: NormalizedEntity): { min: number; max: number; value: number } {
  const rawMin = numberAttr(entity.attributes, "min_color_temp_kelvin") ?? 2000;
  const rawMax = numberAttr(entity.attributes, "max_color_temp_kelvin") ?? 6500;
  const min = rawMax > rawMin ? rawMin : 2000;
  const max = rawMax > rawMin ? rawMax : 6500;
  const current = numberAttr(entity.attributes, "color_temp_kelvin");
  const value = current !== undefined ? Math.min(max, Math.max(min, Math.round(current))) : Math.round((min + max) / 2);
  return { min, max, value };
}

function supportsColor(entity: NormalizedEntity): boolean {
  if (Array.isArray(entity.attributes.rgb_color) && entity.attributes.rgb_color.length === 3) {
    return true;
  }
  const modes = stringArrayAttr(entity.attributes, "supported_color_modes");
  return modes.some((mode) => COLOR_MODES.has(mode));
}

function rgbHexFromAttributes(attrs: Record<string, unknown>): string {
  const rgb = attrs.rgb_color;
  if (Array.isArray(rgb) && rgb.length === 3 && rgb.every((n) => typeof n === "number" && Number.isFinite(n))) {
    const [r, g, b] = rgb.map((n) => Math.min(255, Math.max(0, Math.round(n))).toString(16).padStart(2, "0"));
    return `#${r}${g}${b}`;
  }
  return "#ffb84d";
}

function isHistoricEntity(entity: NormalizedEntity): boolean {
  const trimmed = entity.state.trim();
  return entity.domain === "sensor" && entity.available && (entity.stateClass !== undefined || (Boolean(trimmed) && Number.isFinite(Number(trimmed))));
}

function healthTone(entity: NormalizedEntity): "good" | "warn" | "danger" | "" {
  if (!entity.available) {
    return "danger";
  }
  if (entity.domain === "binary_sensor") {
    if (entity.state === "unknown") {
      return "warn";
    }
    if (entity.deviceClass && DANGER_HEALTH_CLASSES.has(entity.deviceClass)) {
      return entity.state === "on" ? "danger" : "good";
    }
    if (entity.deviceClass && WARN_HEALTH_CLASSES.has(entity.deviceClass)) {
      return entity.state === "on" ? "warn" : "good";
    }
    return entity.state === "on" ? "good" : "warn";
  }
  if (entity.domain === "update") {
    return entity.state === "on" ? "warn" : "good";
  }
  return entity.state === "unknown" ? "warn" : "";
}

function stateContentPart(key: StateContent, entity: NormalizedEntity, hass: HomeAssistant | undefined): string {
  switch (key) {
    case "state":
      return stateLabel(entity, hass);
    case "last-changed":
      return relativeTime(hass, entity.lastChanged);
    case "last-updated":
      return relativeTime(hass, entity.lastUpdated);
    case "brightness": {
      const brightness = numberAttr(entity.attributes, "brightness");
      return brightness === undefined ? "" : `${Math.round((brightness / 255) * 100)}%`;
    }
    case "color-temp": {
      const kelvin = numberAttr(entity.attributes, "color_temp_kelvin");
      const mired = numberAttr(entity.attributes, "color_temp");
      return kelvin ? `${Math.round(kelvin)} K` : mired ? `${Math.round(mired)} mired` : "";
    }
    case "effect": {
      const effect = entity.attributes.effect;
      return typeof effect === "string" && effect && effect.toLowerCase() !== "none" ? effect : "";
    }
    default:
      return "";
  }
}
