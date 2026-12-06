# Changelog

## Unreleased

- Render controls with Home Assistant native elements (`ha-switch`, `ha-control-slider`, `ha-selector`, `ha-button`) with accessible HTML fallbacks; control clicks no longer trigger surface gestures.
- Read recorder history (`history/history_during_period`) for numeric sensors and draw 24h sparklines with min/max ranges (`show_history`).
- Use entity registry `entity_category`, area registry and device registry: device cards list every same-device entity, diagnostics sort last and can be hidden (`show_diagnostics`), `secondary_info: area` shows the area name, device cards show manufacturer/model.
- Badge `yeelight_pro` entities with a "Yeelight Pro" chip and brand styling; all colours come from the theme's `--yl-*` variables mapped onto HA control tokens.
- Add `perform-action` support, HA-native `state_content` parts (brightness, color-temp, effect, last-updated) and relative time labels.

## 0.1.0

- Clean-room HA-native rebuild.
- Registers 8 Yeelight experience Lovelace cards: light, room, scene, strip, health, channel, panel, device.
- Removes legacy specialized card aliases and backend integration skeleton.
- Adds GUI editor, card picker metadata, domain-scoped suggestions, standard HA service controls, and browser harness checks.
- Adds Chinese / English UI labels and exposes the HA visual editor contract on every card element class.
