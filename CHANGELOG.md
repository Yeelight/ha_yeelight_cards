# Changelog / 更新日志

All notable changes to Yeelight Cards are documented here. Every version section
carries the same notes in English and Chinese; GitHub Releases are published from
the matching `v*` tag with the `## <version>` section as the release body.

Yeelight Cards 的全部重要变更都记录在这里。每个版本章节同时提供英文和中文说明；
GitHub Release 由对应的 `v*` 标签触发，以 `## <版本>` 章节作为发布正文。

## Unreleased

### English

_Nothing yet._

### 中文

_暂无。_

## 0.1.0

### English

- First release. Clean-room rebuild of the Yeelight Lovelace card pack on top of Home Assistant native building blocks.
- Registers 8 Yeelight experience cards: `yeelight-light-card`, `yeelight-room-card`, `yeelight-scene-card`, `yeelight-strip-card`, `yeelight-health-card`, `yeelight-channel-card`, `yeelight-panel-card`, `yeelight-device-card`.
- Adds a GUI editor, card picker metadata (`window.customCards`), domain-scoped entity suggestions, and controls that only call standard Home Assistant services (`light.*`, `switch.*`, `fan.*`, `button.press`, `scene.turn_on`, `select.select_option`, `number.set_value`, `homeassistant.*`).
- Renders controls with Home Assistant native elements (`ha-switch`, `ha-control-slider`, `ha-selector`, `ha-button`) with accessible HTML fallbacks; clicks inside a control never trigger the card surface gesture.
- Reads recorder history (`history/history_during_period`) for numeric sensors and draws 24h sparklines with min/max ranges (`show_history`).
- Uses the entity registry `entity_category`, area registry and device registry: device cards list every same-device entity, diagnostics sort last and can be hidden (`show_diagnostics`), `secondary_info: area` shows the area name, device cards show manufacturer and model.
- Badges `yeelight_pro` and `lucore_gateway` entities with a "Yeelight Pro" chip; colours come from the theme's `--yl-*` variables mapped onto HA control tokens, so the `yeelight` / `yeelight pro` themes restyle the cards without card-level overrides.
- Adds `perform-action` support, HA-native `state_content` parts (brightness, color-temp, effect, last-updated) and relative time labels; `secondary_info` accepts `state`, `entity-id`, `last-changed`, `area` and `none`.
- Ships Chinese / English UI labels and exposes the HA visual editor contract (`getConfigElement()` / `getStubConfig()`) on every card element class.
- Fixes history cache keys, reactive update errors, editor field loss and dead configuration; unifies the 12px card radius and a zero-overflow layout in Sections view.
- Removes legacy specialized card aliases and the backend integration skeleton.
- Release gate: lint, unit tests, build, browser smoke and `npm run validate:release` run in GitHub Actions before the GitHub Release is published with `dist/ha_yeelight_cards.js` attached for HACS.

### 中文

- 首个版本。基于 Home Assistant 原生能力干净重建易来 Lovelace 卡片包。
- 注册 8 张易来体验卡片：`yeelight-light-card`、`yeelight-room-card`、`yeelight-scene-card`、`yeelight-strip-card`、`yeelight-health-card`、`yeelight-channel-card`、`yeelight-panel-card`、`yeelight-device-card`。
- 新增可视化编辑器、卡片选择器元数据（`window.customCards`）、按实体域的建议，以及只调用 Home Assistant 标准服务的控件（`light.*`、`switch.*`、`fan.*`、`button.press`、`scene.turn_on`、`select.select_option`、`number.set_value`、`homeassistant.*`）。
- 控件使用 HA 原生元素（`ha-switch`、`ha-control-slider`、`ha-selector`、`ha-button`）渲染，未注册时回落到无障碍 HTML 控件；控件内点击不会触发卡面手势。
- 通过 `history/history_during_period` 读取 recorder 历史，为数值传感器绘制 24 小时趋势线与最值区间（`show_history`）。
- 使用实体注册表 `entity_category`、区域注册表和设备注册表：设备卡列出同一设备的全部实体，诊断类实体排在最后且可隐藏（`show_diagnostics`），`secondary_info: area` 显示区域名，设备卡显示厂商与型号。
- `yeelight_pro` 与 `lucore_gateway` 实体带「Yeelight Pro」徽标；颜色取自主题 `--yl-*` 变量并映射到 HA 控制 token，`yeelight` / `yeelight pro` 主题无需卡片级覆盖即可换肤。
- 支持 `perform-action`、HA 原生 `state_content` 片段（亮度、色温、效果、更新时间）与相对时间标签；`secondary_info` 可选 `state`、`entity-id`、`last-changed`、`area`、`none`。
- 提供中英文界面标签，并在每个卡片元素类上暴露 HA 可视化编辑器契约（`getConfigElement()` / `getStubConfig()`）。
- 修复历史缓存键、响应式更新错误、编辑器丢字段和死配置；统一 12px 卡片圆角与 Sections 视图零溢出布局。
- 移除旧版专用卡片别名和后端集成骨架。
- 发布门禁：lint、单元测试、构建、浏览器冒烟与 `npm run validate:release` 在 GitHub Actions 通过后才会发布 GitHub Release，并附带 HACS 使用的 `dist/ha_yeelight_cards.js`。
