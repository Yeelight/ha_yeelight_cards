import { describe, expect, it } from "vitest";
import { historyRangeLabel, historyWindow, loadHistorySeries, sparklinePath, toSeries } from "../src/history";
import { hass, type RegistryFixture } from "./fixtures";
import type { HomeAssistant } from "../src/types";

const rows = [
  { state: "20", last_changed: "2026-12-04T00:00:00Z" },
  { state: 23, last_changed: "2026-12-04T06:00:00Z" },
  { state: "unavailable", last_changed: "2026-12-04T09:00:00Z" },
  { state: "unknown", last_changed: "2026-12-04T10:00:00Z" },
  { state: "26.5", last_changed: "2026-12-04T12:00:00Z" }
];

const fixture: RegistryFixture = { entities: [], messages: [], history: { "sensor.temp": rows, "sensor.flat": [{ state: "1" }] } };

describe("history sparkline data", () => {
  it("requests a 24h window per entity through the HA websocket", async () => {
    const connection = {};
    const ha = hass({ "sensor.temp": { entity_id: "sensor.temp", state: "26.5", attributes: {} } }, [], fixture) as HomeAssistant & { connection?: object };
    ha.connection = connection;
    const result = await loadHistorySeries(ha, ["sensor.temp"], Date.parse("2026-12-05T12:00:00Z"));
    const series = result.get("sensor.temp");
    expect(series).toMatchObject({ entityId: "sensor.temp", points: [20, 23, 26.5], min: 20, max: 26.5 });
    expect(series?.start).toBe(Date.parse("2026-12-04T12:00:00Z"));
    const messages = fixture.messages ?? [];
    expect(messages[0]).toMatchObject({ type: "history/history_during_period", entity_ids: ["sensor.temp"], start_time: "2026-12-04T12:00:00.000Z", end_time: "2026-12-05T12:00:00.000Z" });
  });

  it("skips entities without enough numeric points and tolerates failures", async () => {
    const connection = {};
    const ha = hass({}, [], fixture) as HomeAssistant & { connection?: object };
    ha.connection = connection;
    const result = await loadHistorySeries(ha, ["sensor.temp", "sensor.flat", "sensor.missing"]);
    expect([...result.keys()]).toEqual(["sensor.temp"]);

    const broken = hass({}, [], fixture);
    broken.callWS = async () => {
      throw new Error("boom");
    };
    expect((await loadHistorySeries(broken, ["sensor.temp"])).size).toBe(0);
    expect((await loadHistorySeries(undefined, ["sensor.temp"])).size).toBe(0);
    expect(historyWindow(Date.parse("2026-12-05T12:00:00Z")).start).toBe(Date.parse("2026-12-04T12:00:00Z"));
  });

  it("caches per connection and shares in-flight requests", async () => {
    const connection = {};
    const ha = hass({}, [], fixture) as HomeAssistant & { connection?: object };
    ha.connection = connection;
    fixture.messages = [];
    const [first, second] = await Promise.all([loadHistorySeries(ha, ["sensor.temp"]), loadHistorySeries(ha, ["sensor.temp"])]);
    expect(first.get("sensor.temp")?.points).toEqual([20, 23, 26.5]);
    expect(second.get("sensor.temp")).toBe(first.get("sensor.temp"));
    await loadHistorySeries({ ...ha }, ["sensor.temp"]);
    expect(fixture.messages).toHaveLength(1);
  });

  it("maps series into a sparkline path and a human range label", () => {
    const window = historyWindow(0);
    expect(toSeries("sensor.x", [{ state: "abc" }], window)).toBeUndefined();
    const series = toSeries("sensor.temp", rows, window)!;
    const path = sparklinePath(series.points);
    expect(path.startsWith("M")).toBe(true);
    expect(path).toContain("L");
    expect(sparklinePath([])).toBe("");
    const flat = sparklinePath([5, 5, 5]);
    expect(flat).toBe("M2.00 14.00 L50.00 14.00 L98.00 14.00");
    expect(sparklinePath([20, 23, 26.5])).toBe("M2.00 26.00 L50.00 14.92 L98.00 2.00");
    expect(historyRangeLabel(series, "°C")).toBe("20 – 26.5 °C");
    expect(historyRangeLabel(series)).toBe("20 – 26.5");
  });
});
