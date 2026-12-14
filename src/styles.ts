import { css } from "lit";

/**
 * 样式约定：
 * - 品牌层只读 `--yl-*`（yeelight / yeelight pro 主题定义），缺失时回落到 HA 原生 token，再回落到字面量。
 * - 卡片圆角单一真相源为 `--ha-card-border-radius`（默认 12px），避免与原生卡片/仪表盘割裂。
 * - 不读 HA 已移除的旧变量族（paper / mdc 控件 / 旧版 switch 与 select / state-icon-active）。
 * - 所有过渡动画在 `prefers-reduced-motion: reduce` 下降级为无动画。
 */
export const cardStyles = css`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  :host {
    display: block;
    container-type: inline-size;
  }

  ha-card {
    /* 品牌语义 token：定义在 ha-card 上，使卡片级 theme 注入的 --yl-* 也能参与解析 */
    --yc-accent: var(--yl-accent, var(--primary-color, #03a9f4));
    --yc-warm: var(--yl-warm, #f6a400);
    --yc-surface: var(--yl-surface, var(--ha-card-background, var(--card-background-color, #fff)));
    --yc-surface-soft: var(--yl-surface-soft, var(--secondary-background-color, #f3f3f3));
    --yc-surface-elevated: var(--yl-surface-elevated, var(--ha-card-background, var(--card-background-color, #fff)));
    --yc-accent-soft: var(--yl-accent-soft, color-mix(in srgb, var(--yc-accent) 16%, transparent));
    --yc-border: var(--yl-border, var(--divider-color, rgba(0, 0, 0, 0.12)));
    --yc-text: var(--yl-text, var(--primary-text-color, #212121));
    --yc-muted: var(--yl-muted, var(--secondary-text-color, #727272));
    --yc-good: var(--yl-state-good-color, var(--success-color, #43a047));
    --yc-warn: var(--yl-state-warn-color, var(--warning-color, #ffb300));
    --yc-danger: var(--yl-state-danger-color, var(--error-color, #db4437));
    --yc-radius: var(--ha-card-border-radius, 12px);
    --yc-shadow: var(--yl-card-shadow, none);
    --yc-control-active: var(--yl-control-active-color, var(--yc-accent));
    --yc-control-idle: var(--yl-control-idle-color, color-mix(in srgb, var(--yc-muted) 55%, transparent));
    --yc-ink: var(--primary-color, #c87e00);
    --yc-focus-ring: 0 0 0 2px var(--yc-surface), 0 0 0 4px var(--yc-accent);

    /* 映射到 HA 原生控件 token */
    --ha-color-fill-primary-normal-resting: var(--yc-ink);
    --ha-color-fill-primary-normal-hover: color-mix(in srgb, var(--yc-ink) 84%, var(--yc-text));
    --ha-color-border-primary-loud: var(--yc-ink);
    --ha-color-on-primary-normal: var(--yc-surface-elevated);
    --ha-switch-thumb-background-color: var(--yc-surface-elevated);
    --ha-switch-thumb-border-color: transparent;
    --ha-switch-min-touch-size: 44px;
    --control-slider-color: var(--yc-ink);
    --control-slider-border-radius: 999px;
    --ha-slider-thumb-color: var(--yc-ink);
    --ha-slider-indicator-color: var(--yc-accent-soft);
    --ha-icon-button-size: 44px;
    --ha-button-height: 44px;

    display: block;
    border-radius: var(--yc-radius);
    background: var(--yc-surface);
    box-shadow: var(--yc-shadow);
    color: var(--yc-text);
    transition: box-shadow 180ms ease, border-color 180ms ease;
  }

  ha-card.fill {
    height: 100%;
  }

  .card {
    position: relative;
    z-index: 0;
    display: grid;
    gap: 12px;
    min-width: 0;
    padding: 16px;
    border-radius: inherit;
  }

  .card:focus-visible {
    outline: 2px solid var(--yc-ink);
    outline-offset: -2px;
  }

  .card.compact {
    gap: 10px;
    padding: 12px;
  }

  .card.fill {
    min-height: 100%;
    grid-template-rows: auto 1fr;
  }

  /* appearance：filled / tonal / plain（默认为 default，不额外处理） */
  .card.filled {
    background: radial-gradient(
      120% 90% at 100% 0%,
      color-mix(in srgb, var(--yc-accent) 22%, transparent) 0%,
      transparent 60%
    ),
      linear-gradient(180deg, var(--yc-surface-soft), var(--yc-surface));
  }

  .card.tonal {
    background: color-mix(in srgb, var(--yc-accent) 8%, var(--yc-surface));
  }

  .card.plain {
    background: transparent;
    box-shadow: inset 0 0 0 1px var(--yc-border);
  }

  /* Yeelight Pro 品牌光晕放到独立伪元素，不覆写 filled 渐变，也不污染 plain 外观 */
  .card.pro:not(.plain)::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    z-index: -1;
    background: radial-gradient(
      140px 100px at 100% 0%,
      color-mix(in srgb, var(--yc-warm) 16%, transparent),
      transparent 70%
    );
  }

  .card.vertical .header {
    grid-template-columns: 1fr;
    justify-items: start;
  }

  .card.vertical .state {
    justify-self: start;
  }

  .header {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .heading {
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  .icon {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 999px;
    background: var(--yc-surface-soft);
    color: var(--yc-text);
    cursor: pointer;
    overflow: hidden;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 180ms ease, color 180ms ease, transform 120ms ease;
  }

  .icon.square {
    border-radius: calc(var(--yc-radius) - 4px);
  }

  .icon.rounded {
    border-radius: calc(var(--yc-radius) + 2px);
  }

  .icon.active {
    color: var(--yc-ink);
    background: var(--yc-accent-soft);
  }

  .card.light .icon.active {
    color: var(--yc-ink);
    background: color-mix(in srgb, var(--yc-warm) 18%, transparent);
  }

  .icon:active {
    transform: scale(0.94);
  }

  .entity-picture {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  .title,
  .subtitle,
  .state {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .title {
    font-size: 15px;
    font-weight: 600;
  }

  .subtitle,
  .state,
  .chip {
    color: var(--yc-muted);
    font-size: 12px;
  }

  .state {
    justify-self: end;
    max-width: 180px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .body {
    display: grid;
    gap: 10px;
    min-width: 0;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    min-width: 0;
  }

  .chip {
    min-height: 24px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid var(--yc-border);
    border-radius: 999px;
    padding: 0 8px;
    background: color-mix(in srgb, var(--yc-surface-soft) 80%, transparent);
    transition: background-color 180ms ease, border-color 180ms ease;
  }

  .chip ha-icon {
    --mdc-icon-size: 14px;
    color: var(--yc-muted);
  }

  /* Yeelight Pro 品牌徽标 */
  .chip.brand {
    border-color: color-mix(in srgb, var(--yc-ink) 45%, transparent);
    background: color-mix(in srgb, var(--yc-accent) 26%, var(--yc-surface));
    color: var(--yc-ink);
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 168px), 1fr));
    gap: 8px;
    min-width: 0;
  }

  .tiles.fixed-columns {
    grid-template-columns: repeat(var(--yc-columns, 2), minmax(0, 1fr));
  }

  /* 原生控件 */
  ha-switch.control-toggle {
    --ha-switch-size: 32px;
    min-height: 44px;
  }

  button.control-toggle {
    min-width: 88px;
  }

  ha-control-slider.control-slider,
  ha-slider.control-slider {
    flex: 1 1 160px;
    min-width: 0;
    --control-slider-thickness: 40px;
  }

  ha-selector.control-select {
    flex: 0 1 auto;
    min-width: 140px;
    max-width: 100%;
  }

  .control-select-fallback {
    display: inline-flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    max-width: 100%;
  }

  input[type="color"].control-color {
    width: 44px;
    height: 44px;
    min-width: 44px;
    padding: 4px;
    border: 1px solid var(--yc-border);
    border-radius: 12px;
    background: var(--yc-surface-soft);
    cursor: pointer;
  }

  ha-button.control-action {
    --ha-button-height: 44px;
  }

  .value {
    min-width: 48px;
    text-align: right;
    font-size: 13px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--yc-text);
  }

  button.text,
  select,
  input[type="range"] {
    min-height: 44px;
  }

  button.text,
  select {
    border: 1px solid var(--yc-border);
    border-radius: 12px;
    background: var(--yc-surface-soft);
    color: var(--yc-text);
    cursor: pointer;
    padding: 0 12px;
    font: inherit;
    transition: border-color 180ms ease, background-color 180ms ease;
  }

  button.text:hover,
  select:hover,
  input[type="color"].control-color:hover {
    border-color: var(--yc-ink);
  }

  .icon:focus-visible,
  .tile:focus-visible,
  button.text:focus-visible,
  select:focus-visible,
  input[type="range"]:focus-visible,
  input[type="color"]:focus-visible {
    outline: 2px solid var(--yc-ink);
    outline-offset: 2px;
  }

  button:disabled,
  select:disabled,
  input:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  select {
    min-width: 0;
    max-width: 100%;
  }

  input[type="range"] {
    flex: 1 1 150px;
    min-width: 0;
    max-width: 100%;
    accent-color: var(--yc-ink);
  }

  .tile {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: 6px;
    min-width: 0;
    max-width: 100%;
    border: 1px solid var(--yc-border);
    border-radius: calc(var(--yc-radius) - 2px);
    padding: 10px;
    background: color-mix(in srgb, var(--yc-surface-soft) 72%, transparent);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: border-color 180ms ease, background-color 180ms ease, transform 120ms ease;
  }

  .tile:hover {
    border-color: color-mix(in srgb, var(--yc-accent) 60%, var(--yc-border));
    background: color-mix(in srgb, var(--yc-accent-soft) 50%, var(--yc-surface-soft));
  }

  .tile:active {
    transform: scale(0.985);
  }

  .tile.unavailable {
    opacity: 0.68;
  }

  .tile.readonly {
    cursor: pointer;
  }

  .tile-head {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .tile-head strong {
    flex: 1 1 auto;
    font-weight: 600;
  }

  .tile strong,
  .tile span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dot {
    flex: 0 0 auto;
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background: var(--yc-control-idle);
  }

  .dot.good {
    background: var(--yc-good);
  }

  .dot.warn {
    background: var(--yc-warn);
  }

  .dot.danger {
    background: var(--yc-danger);
  }

  .tile-role,
  .tag {
    flex: 0 0 auto;
    padding: 0 6px;
    border-radius: 999px;
    font-size: 11px;
    line-height: 16px;
  }

  .tile-role {
    border: 1px solid var(--yc-border);
    color: var(--yc-muted);
    max-width: 45%;
  }

  .tag {
    background: color-mix(in srgb, var(--yc-muted) 16%, transparent);
    color: var(--yc-muted);
  }

  .tile-state {
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    color: var(--yc-text);
  }

  /* 历史趋势迷你图 */
  .history {
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  .sparkline {
    display: block;
    width: 100%;
    height: 28px;
    overflow: visible;
  }

  .sparkline .area {
    fill: var(--yc-accent-soft);
  }

  .sparkline .line {
    fill: none;
    stroke: var(--yc-ink);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }

  .range {
    font-size: 11px;
    color: var(--yc-muted);
  }

  .error {
    border-radius: 8px;
    padding: 8px 10px;
    color: var(--yc-danger);
    background: color-mix(in srgb, var(--yc-danger) 10%, transparent);
    font-size: 12px;
  }

  .empty,
  .empty-line {
    color: var(--yc-muted);
    font-size: 13px;
  }

  .empty-line {
    padding: 10px 12px;
    border: 1px dashed var(--yc-border);
    border-radius: calc(var(--yc-radius) - 2px);
  }

  /* 宽容器：horizontal 布局让头部与内容左右并列 */
  @container (min-width: 520px) {
    .card.horizontal {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      align-items: center;
    }

    .card.horizontal .header {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .card.horizontal .state {
      grid-column: 2;
      justify-self: start;
    }
  }

  @container (max-width: 360px) {
    .card {
      padding: 12px;
    }

    .header {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .state {
      grid-column: 2;
      justify-self: start;
      max-width: 100%;
    }

    .controls,
    .tiles,
    .tiles.fixed-columns {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }

    .control-select-fallback,
    input[type="range"],
    ha-control-slider.control-slider,
    ha-selector.control-select,
    .tile,
    select {
      min-width: 0;
      width: 100%;
      max-width: 100%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    ha-card,
    .icon,
    .chip,
    .tile,
    button.text,
    select {
      transition: none;
    }

    .icon:active,
    .tile:active {
      transform: none;
    }
  }
`;
