import { LitElement, html, nothing, type PropertyValueMap, type TemplateResult } from "lit";
import { cardStyles } from "./styles";
import { executeDomainAction, fireMoreInfo, runLovelaceAction } from "./actions";
import { CARD_BY_KIND } from "./cards/definitions";
import { normalizeConfig, stubConfig } from "./config";
import { domainText, localize, relativeTime } from "./i18n";
import { findEntity, normalizeEntity, numberAttr, stateLabel, stringArrayAttr } from "./entity";
import { experienceLabel, healthLabel, relatedRank, supportsRelatedKind, tileStateLabel } from "./experience";
import { createEditorElement } from "./editor-element";
import { gridOptions, iconStyle } from "./layout";
import {
  areaNameForEntity,
  categoryRank,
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
import { isNativeControlEvent, renderActionButton, renderSelect, renderSlider, renderToggle } from "./controls";
import type { CardDefinition, CardKind, HomeAssistant, NormalizedEntity, StateContent, YeelightCardConfig } from "./types";

const HISTORY_REFRESH_MS = 15 * 60 * 1000;
const BRIGHTNESS_COLOR_MODES = new Set(["brightness", "color_temp", "ct", "hs", "xy", "rgb", "rgbw", "rgbww"]);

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

  setConfig(config: unknown): void {
    this.config = normalizeConfig(config, this.definition.type);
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
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.clearTapTimer();
    this.clearHistoryTimer();
  }

  getCardSize(): number {
    return this.definition.kind === "device" ? 3 : 2;
  }

  getGridOptions(): Record<string, number> {
    return gridOptions(this.definition.kind, this.config);
  }

  protected override updated(changed: PropertyValueMap<this> | Map<PropertyKey, unknown>): void {
    super.updated(changed);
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
    const classes = [
      "card",
      config.layout === "compact" ? "compact" : "",
      config.layout === "horizontal" ? "horizontal" : "",
      config.content_layout === "vertical" || config.vertical ? "vertical" : "",
      config.appearance,
      entity.domain === "light" ? "light" : "",
      pro ? "pro" : "",
      config.fill_container ? "fill" : ""
    ]
      .filter(Boolean)
      .join(" ");
    return html`
      <ha-card .header=${config.title || nothing} .theme=${config.theme || nothing}>
        <div
          class=${classes}
          @click=${(event: MouseEvent) => this.onSurfaceClick(event, entity)}
          @dblclick=${(event: MouseEvent) => this.onSurfaceDoubleClick(event, entity)}
          @contextmenu=${(event: MouseEvent) => this.onSurfaceHold(event, entity)}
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

  private renderHeader(config: YeelightCardConfig, entity: NormalizedEntity, active: boolean): TemplateResult {
    const title = config.name || (config.primary_info === "state" ? this.stateText(config, entity) : entity.name);
    const subtitle = this.subtitleText(config, entity);
    return html`
      <div class="header">
        ${config.show_icon && config.icon_type !== "none"
          ? html`<button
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
        ${config.show_state && !config.hide_state ? html`<div class="state">${this.stateText(config, entity)}</div>` : nothing}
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

  private subtitleText(config: YeelightCardConfig, entity: NormalizedEntity): string {
    switch (config.secondary_info) {
      case "entity-id":
        return entity.entityId;
      case "last-changed":
        return relativeTime(this.hass, entity.lastChanged);
      case "area":
        return areaNameForEntity(this.registryIndex, entity.entityId) ?? stateLabel(entity, this.hass);
      case "none":
        return "";
      default:
        return stateLabel(entity, this.hass);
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
      const lights = [entity, ...related].filter((item) => item.domain === "light");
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
            onChange: (value, event) => void this.run(event, entityId, "percentage", value)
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
      onChange: (checked, event) => void this.run(event, entity.entityId, checked ? "turn_on" : "turn_off")
    });
  }

  private renderLightControls(entity: NormalizedEntity): TemplateResult {
    const brightness = numberAttr(entity.attributes, "brightness");
    const value = entity.state === "on" && brightness !== undefined ? Math.round((brightness / 255) * 100) : 0;
    const effectList = stringArrayAttr(entity.attributes, "effect_list");
    return html`
      ${supportsBrightness(entity)
        ? renderSlider({
            min: 0,
            max: 100,
            step: 1,
            value,
            label: localize(this.hass, "a11y.brightness_of", { entity: entity.name }),
            onChange: (next, event) => void this.run(event, entity.entityId, next <= 0 ? "turn_off" : "brightness", next)
          })
        : nothing}
      ${this.renderOptionSelect(localize(this.hass, "control.effect"), entity, "effect", effectList, typeof entity.attributes.effect === "string" ? entity.attributes.effect : "")}
    `;
  }

  private renderOptionSelect(label: string, entity: NormalizedEntity, action: "option" | "effect", options: string[], value: string): TemplateResult {
    return renderSelect({
      hass: this.hass,
      label,
      options,
      value: options.includes(value) ? value : options[0],
      onChange: (next, event) => void this.run(event, entity.entityId, action, next)
    });
  }

  private renderNumber(entity: NormalizedEntity): TemplateResult {
    const min = numberAttr(entity.attributes, "min") ?? 0;
    const max = numberAttr(entity.attributes, "max") ?? 100;
    const step = numberAttr(entity.attributes, "step") ?? 1;
    const current = Number(entity.state);
    return html`<div class="controls">
      ${renderSlider({
        min,
        max,
        step,
        value: Number.isFinite(current) ? current : min,
        label: localize(this.hass, "a11y.value_of", { entity: entity.name }),
        onChange: (value, event) => void this.run(event, entity.entityId, "number", value)
      })}
      <span class="value">${stateLabel(entity, this.hass)}</span>
    </div>`;
  }

  private renderExperienceTiles(config: YeelightCardConfig, main: NormalizedEntity): TemplateResult {
    const entities = this.relatedEntities(config, main);
    if (!entities.length) {
      return this.renderEmptyExperience(config, main);
    }
    return html`<div class="tiles">${entities.map((item) => this.renderTile(config, item))}</div>`;
  }

  private renderTile(config: YeelightCardConfig, entity: NormalizedEntity): TemplateResult {
    const health = this.definition.kind === "health";
    const category = entityCategory(this.registryIndex, entity.entityId);
    const state = tileStateLabel(entity, this.hass);
    const series = config.show_history ? this.history.get(entity.entityId) : undefined;
    return html`
      <div
        class=${`tile ${entity.available ? "" : "unavailable"} ${entity.readOnly ? "readonly" : ""}`}
        role="button"
        tabindex="0"
        aria-label=${localize(this.hass, "a11y.open_entity", { entity: `${entity.name} ${state}` })}
        @click=${(event: MouseEvent) => this.onTileActivate(event, entity)}
        @keydown=${(event: KeyboardEvent) => this.onTileKey(event, entity)}
      >
        <div class="tile-head">
          ${health ? html`<span class=${`dot ${healthTone(entity)}`} aria-hidden="true"></span>` : nothing}
          <strong>${health ? healthLabel(this.hass, entity) : experienceLabel(this.hass, entity)}</strong>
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
    return html`<div class="empty-line">${message}${isYeelightProEntity(this.registryIndex, main.entityId) ? "" : ` · ${localize(this.hass, "summary.yeelight_pro_hint")}`}</div>`;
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
    if (this.definition.kind === "light") {
      return [];
    }
    const deviceId = registryDeviceId(this.registryIndex, main?.entityId);
    return registryEntitiesForDevice(this.registryIndex, deviceId, { proOnly: this.definition.kind !== "device" }).filter((entityId) => entityId !== main?.entityId && !isHiddenEntity(this.registryIndex, entityId));
  }

  private loadRegistry(): void {
    const hass = this._hass;
    if (!this.isConnected || !hass) {
      return;
    }
    const request = ++this.registryRequest;
    loadRegistryIndex(hass).then((index) => {
      // 注册表数据与 hass 快照无关：只要是最新一次请求且卡片仍挂载，就应用结果。
      if (request === this.registryRequest && this.isConnected) {
        this.registryIndex = index;
        this.requestUpdate();
      }
    });
  }

  private scheduleHistory(): void {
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
    void this.refreshHistory(ids);
    this.historyTimer = window.setTimeout(() => void this.refreshHistory(ids), HISTORY_REFRESH_MS);
  }

  private async refreshHistory(ids: string[]): Promise<void> {
    const key = ids.join("|");
    const result = await loadHistorySeries(this._hass, ids);
    if (!this.isConnected || key !== this.historyKey) {
      return;
    }
    this.history = result;
    this.requestUpdate();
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

  private async run(event: Event, entityId: string, action: string, value?: string | number): Promise<void> {
    event.stopPropagation();
    this.error = "";
    try {
      await executeDomainAction(this.hass, entityId, action, value);
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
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
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    fireMoreInfo(this, entity.entityId);
  }

  private async onIconClick(event: Event, entity: NormalizedEntity): Promise<void> {
    event.stopPropagation();
    this.clearTapTimer();
    this.error = "";
    try {
      await runLovelaceAction(this, this.hass, this.config!, entity, "icon_tap");
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
    }
  }

  private onIconDoubleClick(event: MouseEvent, entity: NormalizedEntity): void {
    event.stopPropagation();
    event.preventDefault();
    this.clearTapTimer();
    void this.runIconAction(entity, "icon_double_tap");
  }

  private onIconHold(event: MouseEvent, entity: NormalizedEntity): void {
    event.stopPropagation();
    event.preventDefault();
    this.clearTapTimer();
    void this.runIconAction(entity, "icon_hold");
  }

  private async onSurfaceClick(event: MouseEvent, entity: NormalizedEntity): Promise<void> {
    if (isNativeControlEvent(event)) {
      return;
    }
    this.clearTapTimer();
    this.tapTimer = window.setTimeout(() => {
      this.runAction(entity, "tap");
    }, 220);
  }

  private onSurfaceDoubleClick(event: MouseEvent, entity: NormalizedEntity): void {
    if (isNativeControlEvent(event)) {
      return;
    }
    event.preventDefault();
    this.clearTapTimer();
    void this.runAction(entity, "double_tap");
  }

  private onSurfaceHold(event: MouseEvent, entity: NormalizedEntity): void {
    if (isNativeControlEvent(event)) {
      return;
    }
    event.preventDefault();
    this.clearTapTimer();
    void this.runAction(entity, "hold");
  }

  private async runAction(entity: NormalizedEntity, trigger: "tap" | "hold" | "double_tap"): Promise<void> {
    try {
      await runLovelaceAction(this, this.hass, this.config!, entity, trigger);
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
    }
  }

  private async runIconAction(entity: NormalizedEntity, trigger: "icon_hold" | "icon_double_tap"): Promise<void> {
    this.error = "";
    try {
      await runLovelaceAction(this, this.hass, this.config!, entity, trigger);
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
    }
  }

  private clearTapTimer(): void {
    if (this.tapTimer !== undefined) {
      window.clearTimeout(this.tapTimer);
      this.tapTimer = undefined;
    }
  }

  private clearHistoryTimer(): void {
    if (this.historyTimer !== undefined) {
      window.clearTimeout(this.historyTimer);
      this.historyTimer = undefined;
    }
  }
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

function isHistoricEntity(entity: NormalizedEntity): boolean {
  return entity.domain === "sensor" && entity.available && (entity.stateClass !== undefined || Number.isFinite(Number(entity.state)));
}

function healthTone(entity: NormalizedEntity): "good" | "warn" | "danger" | "" {
  if (!entity.available) {
    return "danger";
  }
  if (entity.domain === "binary_sensor") {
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
