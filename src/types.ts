/**
 * Temperature in degrees Celsius.
 * @brand
 */
export type Celsius = number & { readonly __brand: "Celsius" };

/**
 * Wind speed in meters per second.
 * @brand
 */
export type MetersPerSecond = number & { readonly __brand: "MetersPerSecond" };

/**
 * Percentage value between 0 and 100.
 * @brand
 */
export type Percentage = number & { readonly __brand: "Percentage" };

/**
 * Input weather parameters for frost risk calculation.
 */
export interface WeatherInput {
  /** Air temperature in degrees Celsius. */
  readonly temperature: Celsius;
  /** Relative humidity percentage (0-100). */
  readonly humidity: Percentage;
  /** Wind speed in meters per second. */
  readonly windSpeed: MetersPerSecond;
  /** Cloud cover percentage (0-100). */
  readonly cloudCover: Percentage;
}

/**
 * Frost risk severity classification.
 */
export type FrostRiskLevel = "none" | "low" | "moderate" | "high";

/**
 * Meteorological factors contributing to frost risk determination.
 */
export interface ContributingFactors {
  /** Temperature is at or near freezing (≤ 4°C). */
  readonly nearFreezing: boolean;
  /** High humidity indicates condensation risk. */
  readonly highHumidityRisk: boolean;
  /** Calm winds (< 2 m/s) allow radiative cooling. */
  readonly calmConditions: boolean;
  /** Clear skies allow heat escape (cloud cover < 25%). */
  readonly clearSky: boolean;
}

/**
 * Result of dew point calculation.
 */
export interface DewPointResult {
  /** Calculated dew point temperature in degrees Celsius. */
  readonly dewPoint: Celsius;
  /** Calculation method identifier. */
  readonly method: "Magnus-Tetens" | "Arden-Buck";
}

/**
 * Result of frost point calculation.
 */
export interface FrostPointResult {
  /** Calculated frost point temperature in degrees Celsius. */
  readonly frostPoint: Celsius;
  /** Associated dew point used in calculation. */
  readonly dewPoint: Celsius;
}

/**
 * Complete frost risk assessment output.
 */
export interface FrostRiskResult {
  /** Categorical risk level assessment. */
  readonly riskLevel: FrostRiskLevel;
  /** Breakdown of meteorological conditions affecting risk. */
  readonly contributingFactors: ContributingFactors;
  /** Dew point analysis. */
  readonly dewPointResult: DewPointResult;
  /** Frost point analysis. */
  readonly frostPointResult: FrostPointResult;
  /** Confidence score 0.0-1.0 based on input data quality. */
  readonly confidence: number;
}

/**
 * Single day entry for Growing Degree Day accumulation.
 */
export interface GrowingDegreeDayEntry {
  /** Date in ISO 8601 format (YYYY-MM-DD). */
  readonly date: string;
  /** Daily minimum temperature in degrees Celsius. */
  readonly minTemp: Celsius;
  /** Daily maximum temperature in degrees Celsius. */
  readonly maxTemp: Celsius;
  /** GDD contribution for this day (max(0, (Tmax + Tmin)/2 - Tbase)). */
  readonly contribution: number;
}

/**
 * Configuration for Growing Degree Day accumulation tracking.
 */
export interface GddAccumulatorConfig {
  /** Base temperature threshold (°C) below which no accumulation occurs. */
  readonly baseTemperature: Celsius;
  /** Optional maximum temperature cap (°C) for calculation. */
  readonly maxTemperatureCap?: Celsius;
  /** Start date for accumulation period (ISO 8601). */
  readonly startDate: string;
  /** Optional end date for accumulation period (ISO 8601). */
  readonly endDate?: string;
}

/**
 * Result of Growing Degree Day accumulation calculation.
 */
export interface GddAccumulatorResult {
  /** Total accumulated GDD over the period. */
  readonly totalGdd: number;
  /** Chronological array of daily entries. */
  readonly entries: readonly GrowingDegreeDayEntry[];
  /** Running totals mapped by date string (YYYY-MM-DD). */
  readonly accumulatedByDate: Readonly<Record<string, number>>;
}