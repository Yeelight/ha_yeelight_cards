# Yeelight Cards

[English](README.md) | [中文](README_zh.md)

Yeelight Cards 是面向 Home Assistant Lovelace 仪表盘的易来灯光体验卡片包。
它是前端 Dashboard 插件：在浏览器里读取 Home Assistant 实体状态、实体注册表
和设备注册表，并通过 Home Assistant 标准服务执行控制。

它本身不连接易来云端、局域网网关或私有部署。它可以配合任意 Home Assistant
实体使用；如果已安装 Yeelight Pro 集成，也可以展示和聚合同设备下的
Yeelight Pro 实体。

## 卡片

| 卡片类型 | 重点用途 | 建议实体域 |
| --- | --- | --- |
| `custom:yeelight-light-card` | 单灯控制 | `light` |
| `custom:yeelight-room-card` | 房间灯光层和摘要 | `light`、`group`、`switch` |
| `custom:yeelight-scene-card` | 场景、按钮、效果和模式 | `scene`、`button`、`select` |
| `custom:yeelight-strip-card` | 灯带、渐变、效果和相关参数 | `light`、`select`、`number`、`sensor` |
| `custom:yeelight-health-card` | 在线、固件、LAN、网关、云端和更新诊断 | `sensor`、`binary_sensor`、`switch`、`update` |
| `custom:yeelight-channel-card` | 主光、氛围光、夜灯、继电器和多通道层 | `light`、`switch`、`number`、`select`、`sensor` |
| `custom:yeelight-panel-card` | 情景面板和点击式控制 | `light`、`button`、`select`、`number`、`sensor`、`switch` |
| `custom:yeelight-device-card` | 设备级 Yeelight Pro 能力摘要 | `light`、`switch`、`sensor`、`binary_sensor`、`event`、`button`、`select`、`number`、`scene`、`update` |

## 安装

### HACS 安装

[![打开 Home Assistant 并把本仓库添加到 HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Yeelight&repository=ha_yeelight_cards&category=plugin)

可以点击上方快捷入口，也可以手动添加：

1. 打开 Home Assistant。
2. 进入 **HACS**。
3. 打开右上角三个点菜单，选择 **Custom repositories**。
4. **Repository** 填写：

   ```text
   https://github.com/Yeelight/ha_yeelight_cards
   ```

5. **Type** 选择 **Dashboard**。
6. 点击 **Add**。
7. 在 HACS 中打开 **Yeelight Cards** 并点击 **Download**。
8. HACS 添加仪表盘资源后，刷新浏览器页面。

HACS 应该通过以下路径加载卡片 bundle：

```text
/hacsfiles/ha_yeelight_cards/ha_yeelight_cards.js
```

### 手动安装

自行构建（`npm run build`），或从
[最新 GitHub Release](https://github.com/Yeelight/ha_yeelight_cards/releases)
下载 `dist/ha_yeelight_cards.js`，然后复制到：

```text
/config/www/ha_yeelight_cards/ha_yeelight_cards.js
```

然后在仪表盘资源中添加 JavaScript module：

```yaml
url: /local/ha_yeelight_cards/ha_yeelight_cards.js
type: module
```

## 示例

```yaml
type: custom:yeelight-light-card
entity: light.living_room
entities:
  - light.living_room_ambient
  - select.living_room_effect
```

## 配置

可视化编辑器暴露 Home Assistant 原生字段：

- `entity`、`entities`、`title`、`name`（支持 HA 结构化 `entity_name`）、`icon`、`icon_height`、`color`、`theme`、`columns`
- 布局和外观：`layout`、`content_layout`、`appearance`、
  `fill_container`（YAML 仍向后兼容 `vertical`）
- 显示控制：`primary_info`、`secondary_info`、`state_content`、
  `icon_type`、`icon_shape`、`show_name`、`show_state`、`show_controls`、
  `state_color`（YAML 仍向后兼容 `hide_state`、`show_icon`、`show_entity_picture`）
- HA 数据：`show_history`（默认 `true`）为数值传感器绘制 recorder 近 24 小时趋势线与最值区间；
  `show_diagnostics`（默认 `true`）控制设备卡是否展示 `entity_category: diagnostic` 的实体
  （无论如何诊断实体都排在主能力之后并带「诊断」标签）
- 动作：`tap_action`、`hold_action`、`double_tap_action`、
  `icon_tap_action`、`icon_hold_action`、`icon_double_tap_action`，
  支持 `more-info`、`toggle`、`call-service`、`perform-action`、`navigate`、`url`

`secondary_info` 可选 `state`、`entity-id`、`last-changed`、`area`（区域注册表名称，
实体无区域时回落到设备区域）、`none`；`state_content` 可选 `state`、`last-changed`、
`last-updated`、`brightness`、`color-temp`、`effect`，多项以「·」连接。

卡片选择器元数据通过 `window.customCards` 注册；每个卡片类也提供静态
`getConfigElement()` 和 `getStubConfig()`。

## 控制能力

卡片只调用 Home Assistant 标准服务：

- `light.turn_on` / `light.turn_off`，实体暴露相关属性时支持亮度百分比、色温（`color_temp_kelvin`）、基础彩光（`rgb_color`）和效果选择
- `homeassistant.turn_on` / `homeassistant.turn_off` / `homeassistant.toggle`（用于 `group` 域实体）
- `switch.turn_on` / `switch.turn_off`
- `fan.turn_on` / `fan.turn_off` / `fan.set_percentage`
- `button.press`
- `scene.turn_on`
- `select.select_option`
- `number.set_value`

不可用、只读或不支持的实体只展示状态，不显示写控制项。

控件优先使用 Home Assistant 原生元素（`ha-switch`、`ha-control-slider`、`ha-selector`、
`ha-button`），跟随当前主题、键盘与读屏行为；元素未注册时回落到无障碍 HTML 控件。
控件内部的点击不会触发卡面手势。数值传感器磁贴通过 Home Assistant WebSocket 调用
`history/history_during_period` 读取 recorder 历史，展示趋势线与区间；recorder 不可用时只是不画线。

## Yeelight Pro 感知

当 Home Assistant registry API 可用时，卡片会识别 `yeelight_pro` 与 `lucore_gateway` 平台实体
（或设备 identifiers 使用上述域的实体），显示「Yeelight Pro」徽标并给卡片加品牌标识，
并可自动聚合同一设备下的关联实体，用于房间、多通道、灯带、健康、
场景、面板和设备摘要；设备卡会列出该设备的全部实体（不限平台）。颜色全部取自主题的
`--yl-*` 品牌变量（`--yl-accent`、`--yl-warm`、`--yl-surface`、`--yl-border` 等），
缺失时回落到 Home Assistant 原生 token，因此 `yeelight` / `yeelight pro` 主题无需卡片级覆盖即可换肤。
若 registry 不可读，手动配置的 `entities` 仍会正常渲染。

## 开发

```bash
npm install
npm run build
npm run lint
npm test
npm run test:browser
npm run validate:release
```

真实 Home Assistant 验证：

```bash
HA_LIVE_URL=http://<your-ha-host>:8123/<dashboard>/<view> \
HA_LIVE_USERNAME=<username> \
HA_LIVE_PASSWORD=<password> \
npm run test:ha-live
```

## 边界

- 这是 Lovelace 前端插件，不是 Home Assistant 集成。
- 它不会创建实体、设备、自动化、场景或服务。
- 它不实现易来云端登录、局域网控制、私有部署或推送订阅。
- 它不替代所有通用卡片；基础实体仍优先使用 HA Tile/Light 等原生卡片。

## 许可证

## 更新日志

双语发布说明见 [CHANGELOG.md](CHANGELOG.md)。发布由 `v*` 标签自动触发：GitHub Actions
依次执行 lint、测试、构建、浏览器冒烟和 `npm run validate:release`，通过后把
`dist/ha_yeelight_cards.js` 附到 GitHub Release，供 HACS 下载。

MIT License