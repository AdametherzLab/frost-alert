/**
 * Public API entry point for frost-alert.
 * 
 * Re-exports all types and functions for frost risk prediction,
 * dew point calculation, frost point estimation, and growing degree day accumulation.
 * 
 * @module frost-alert
 */

export type {
  Celsius,
  MetersPerSecond,
  Percentage,
  WeatherInput,
  FrostRiskLevel,
  ContributingFactors,
  DewPointResult,
  FrostPointResult,
  FrostRiskResult,
  GrowingDegreeDayEntry,
  GddAccumulatorConfig,
  GddAccumulatorResult,
} from "./types.js";

export { predictFrostRisk } from "./predictor.js";

export {
  calculateDewPoint,
  estimateFrostPoint,
  accumulateGdd,
} from "./utils.js";