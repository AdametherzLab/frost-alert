import type {
  WeatherInput,
  FrostRiskResult,
  FrostRiskLevel,
  ContributingFactors,
  DewPointResult,
  FrostPointResult,
  Celsius,
  MetersPerSecond,
  Percentage,
} from "./types.js";
import { calculateDewPoint, calculateFrostPoint } from "./utils.js";

/**
 * Assess temperature-based frost risk score.
 * @returns Normalized risk score between 0.0 (no risk) and 1.0 (critical)
 */
function assessTemperatureRisk(temperature: Celsius): number {
  if (temperature <= 0) return 1.0;
  if (temperature <= 2) return 0.75;
  if (temperature <= 4) return 0.5;
  if (temperature <= 7) return 0.25;
  return 0;
}

/**
 * Assess humidity contribution to frost formation risk.
 * Evaluates condensation potential based on relative humidity and
 * temperature-dewpoint spread.
 */
function assessHumidityRisk(
  humidity: Percentage,
  dewPoint: Celsius,
  temperature: Celsius
): number {
  const spread = temperature - dewPoint;
  if (humidity >= 90 && spread <= 2) return 0.9;
  if (humidity >= 85 && spread <= 3) return 0.7;
  if (humidity >= 80) return 0.5;
  if (humidity >= 65) return 0.3;
  return 0;
}

/**
 * Assess wind speed effect on radiative cooling risk.
 * Calm conditions trap cold air near the surface; wind mixes warmer air downward.
 */
function assessWindRisk(windSpeed: MetersPerSecond): number {
  if (windSpeed < 0.5) return 1.0;
  if (windSpeed < 2) return 0.7;
  if (windSpeed < 4) return 0.4;
  if (windSpeed < 6) return 0.2;
  return 0;
}

/**
 * Assess cloud cover effect on nocturnal radiative cooling.
 * Clear skies allow terrestrial radiation escape; clouds act as insulators.
 */
function assessCloudCoverRisk(cloudCover: Percentage): number {
  if (cloudCover < 10) return 1.0;
  if (cloudCover < 25) return 0.8;
  if (cloudCover < 50) return 0.5;
  if (cloudCover < 75) return 0.2;
  return 0;
}

/**
 * Predict frost risk from meteorological conditions using a weighted multi-factor
 * scoring algorithm. Combines temperature proximity to freezing, humidity-induced
 * condensation potential, wind-mediated turbulent mixing, and radiative cooling
 * potential under clear skies.
 *
 * @param weather - Current meteorological observations with branded unit types
 * @returns Comprehensive frost risk assessment including contributing factors,
 *          dew point analysis, frost point calculation, and confidence metric
 * @throws {RangeError} If humidity or cloud cover outside valid 0-100 range,
 *                      or if wind speed is negative
 * @example
 * const assessment = predictFrostRisk({
 *   temperature: -1.5 as Celsius,
 *   humidity: 88 as Percentage,
 *   windSpeed: 0.5 as MetersPerSecond,
 *   cloudCover: 5 as Percentage
 * });
 * // assessment.riskLevel === "high"
 */
export function predictFrostRisk(weather: WeatherInput): FrostRiskResult {
  if (weather.humidity < 0 || weather.humidity > 100) {
    throw new RangeError("Relative humidity must be between 0 and 100 percent");
  }
  if (weather.cloudCover < 0 || weather.cloudCover > 100) {
    throw new RangeError("Cloud cover must be between 0 and 100 percent");
  }
  if (weather.windSpeed < 0) {
    throw new RangeError("Wind speed cannot be negative");
  }

  const dewPointResult: DewPointResult = calculateDewPoint(
    weather.temperature,
    weather.humidity
  );

  const frostPointResult: FrostPointResult = calculateFrostPoint(
    weather.temperature,
    dewPointResult.dewPoint
  );

  const temperatureScore = assessTemperatureRisk(weather.temperature);
  const humidityScore = assessHumidityRisk(
    weather.humidity,
    dewPointResult.dewPoint,
    weather.temperature
  );
  const windScore = assessWindRisk(weather.windSpeed);
  const cloudScore = assessCloudCoverRisk(weather.cloudCover);

  const compositeScore =
    temperatureScore * 0.40 +
    humidityScore * 0.25 +
    windScore * 0.20 +
    cloudScore * 0.15;

  let riskLevel: FrostRiskLevel;
  if (compositeScore >= 0.7) {
    riskLevel = "high";
  } else if (compositeScore >= 0.4) {
    riskLevel = "moderate";
  } else if (compositeScore >= 0.15) {
    riskLevel = "low";
  } else {
    riskLevel = "none";
  }

  const contributingFactors: ContributingFactors = {
    nearFreezing: weather.temperature <= 4,
    highHumidityRisk: humidityScore >= 0.5,
    calmConditions: weather.windSpeed < 2,
    clearSky: weather.cloudCover < 25,
  };

  let confidence = 1.0;
  if (weather.humidity === 0 || weather.humidity === 100) confidence -= 0.05;
  if (weather.temperature < -40 || weather.temperature > 50) confidence -= 0.15;
  if (weather.windSpeed > 30) confidence -= 0.1;

  return {
    riskLevel,
    contributingFactors,
    dewPointResult,
    frostPointResult,
    confidence: Math.max(0, Math.min(1, confidence)),
  } satisfies FrostRiskResult;
}