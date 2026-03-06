import { describe, it, expect } from "bun:test";
import {
  predictFrostRisk,
  calculateDewPoint,
  estimateFrostPoint,
  accumulateGdd,
} from "../src/index.js";
import type { WeatherInput, GddAccumulatorConfig } from "../src/index.js";

describe("frost-alert public API", () => {
  it("predictFrostRisk returns high risk for sub-zero temperatures with low humidity and clear skies", () => {
    const input: WeatherInput = {
      temperatureCelsius: -2,
      relativeHumidity: 30,
      windSpeedKph: 5,
      cloudCoverPercent: 0,
    };
    const result = predictFrostRisk(input);
    expect(result.riskLevel).toBe("high");
  });

  it("predictFrostRisk returns none risk for warm temperatures", () => {
    const input: WeatherInput = {
      temperatureCelsius: 15,
      relativeHumidity: 50,
      windSpeedKph: 10,
      cloudCoverPercent: 20,
    };
    const result = predictFrostRisk(input);
    expect(result.riskLevel).toBe("none");
  });

  it("calculateDewPoint returns correct dew point and spread for known meteorological values", () => {
    const result = calculateDewPoint(20, 50);
    expect(result.dewPointCelsius).toBeCloseTo(9.26, 1);
    expect(result.spreadCelsius).toBeCloseTo(10.74, 1);
  });

  it("estimateFrostPoint returns isBelowFreezing true when frost point is below 0°C", () => {
    const result = estimateFrostPoint(2, -2);
    expect(result.isBelowFreezing).toBe(true);
    expect(result.frostPointCelsius).toBeLessThan(0);
  });

  it("accumulateGdd correctly sums growing degree days over a multi-day series with a base temperature", () => {
    const config: GddAccumulatorConfig = {
      baseTemperatureCelsius: 10,
      entries: [
        { date: "2024-03-15", minTempCelsius: 8, maxTempCelsius: 18 },
        { date: "2024-03-16", minTempCelsius: 10, maxTempCelsius: 20 },
      ],
    };
    const result = accumulateGdd(config);
    expect(result.totalGdd).toBe(8);
    expect(result.dailyGdd).toHaveLength(2);
    expect(result.dailyGdd[0].gdd).toBe(3);
    expect(result.dailyGdd[0].cumulativeGdd).toBe(3);
    expect(result.dailyGdd[1].gdd).toBe(5);
    expect(result.dailyGdd[1].cumulativeGdd).toBe(8);
    expect(result.averageDailyGdd).toBe(4);
  });
});