export type CardKind = "light" | "room" | "scene" | "strip" | "health" | "channel" | "panel" | "device";

export type LovelaceActionName = "more-info" | "toggle" | "call-service" | "perform-action" | "navigate" | "url" | "none";
export type LovelaceActionTrigger = "tap" | "icon_tap" | "hold" | "icon_hold" | "double_tap" | "icon_double_tap";

export type LovelaceActionConfig = {
  action?: LovelaceActionName;
  service?: string;
  service_data?: Record<string, unknown>;
  perform_action?: string;
  data?: Record<string, unknown>;
  target?: Record<string, unknown>;
  navigation_path?: string;
  navigation_replace_path?: boolean;
  url_path?: string;
  confirmation?: boolean | { text?: string; exclusions?: Record<string, unknown> };
};

export type SecondaryInfo = "state" | "entity-id" | "last-changed" | "area" | "none";
export type StateContent = "state" | "last-changed" | "last-updated" | "brightness" | "color-temp" | "effect";

export type YeelightCardConfig = {
  type: string;
  entity?: string;
  entities?: Array<string | { entity: string; name?: string }>;
  title?: string;
  name?: string;
  icon?: string;
  icon_height?: string;
  color?: string;
  theme?: string;
  columns?: number;
  layout: "default" | "compact" | "horizontal";
  content_layout: "horizontal" | "vertical";
  appearance: "default" | "filled" | "tonal" | "plain";
  primary_info: "name" | "state";
  secondary_info: SecondaryInfo;
  state_content?: StateContent[];
  icon_type: "icon" | "entity-picture" | "none";
  icon_shape: "circle" | "square" | "rounded";
  show_entity_picture: boolean;
  show_name: boolean;
  show_icon: boolean;
  show_state: boolean;
  hide_state: boolean;
  show_controls: boolean;
  show_history: boolean;
  show_diagnostics: boolean;
  state_color: boolean;
  fill_container: boolean;
  vertical: boolean;
  grid_options?: Record<string, unknown>;
  tap_action?: LovelaceActionConfig;
  icon_tap_action?: LovelaceActionConfig;
  hold_action?: LovelaceActionConfig;
  icon_hold_action?: LovelaceActionConfig;
  double_tap_action?: LovelaceActionConfig;
  icon_double_tap_action?: LovelaceActionConfig;
};

export type HassEntity = {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
  last_updated?: string;
};

export type HomeAssistant = {
  states: Record<string, HassEntity>;
  connected?: boolean;
  locale?: { language?: string };
  /** HA 的长连接对象：跨 hass 快照稳定，用作注册表/历史缓存的键，避免每次状态更新都重新拉取。 */
  connection?: object;
  callService: (domain: string, service: string, data?: Record<string, unknown>) => Promise<unknown>;
  callWS?: <T = unknown>(message: Record<string, unknown>) => Promise<T>;
  /** HA ≥ 2023.4 提供：按 locale 与 device_class 格式化实体状态。 */
  formatEntityState?: (stateObj: HassEntity, state?: string) => string;
};

export type CardDefinition = {
  kind: CardKind;
  tag: string;
  type: string;
  name: string;
  nameKey: string;
  description: string;
  descriptionKey: string;
  icon: string;
  domains: string[];
  semantic: "light" | "room" | "scene" | "strip" | "health" | "channel" | "panel" | "device";
  label: string;
  labelKey: string;
};

export type NormalizedEntity = {
  entityId: string;
  domain: string;
  state: string;
  name: string;
  icon: string;
  available: boolean;
  readOnly: boolean;
  attributes: Record<string, unknown>;
  lastChanged?: string;
  lastUpdated?: string;
  unit?: string;
  deviceClass?: string;
  stateClass?: string;
};

declare global {
  interface Window {
    customCards?: Array<Record<string, unknown>>;
    loadCardHelpers?: () => Promise<{ createCardElement: (config: Record<string, unknown>) => HTMLElement }>;
    navigate?: (path: string, options?: { replace?: boolean }) => void;
  }
}
