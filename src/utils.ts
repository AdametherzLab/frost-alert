import type {
  Celsius,
  Percentage,
  DewPointResult,
  FrostPointResult,
  GrowingDegreeDayEntry,
  GddAccumulatorConfig,
  GddAccumulatorResult
} from "./types.js";

/**
 * Calculate dew point temperature using the Magnus-Tetens formula.
 * 
 * @param temperature - Air temperature in degrees Celsius
 * @param humidity - Relative humidity percentage (0-100)
 * @returns Dew point calculation result including method used
 * @throws {RangeError} If humidity is outside 0-100 range or temperature is extreme
 * @example
 * const result = calculateDewPoint(15.5 as Celsius, 80 as Percentage);
 * console.log(result.dewPoint); // ~12.1°C
 */
export function calculateDewPoint(temperature: Celsius, humidity: Percentage): DewPointResult {
  if (humidity < 0 || humidity > 100) {
    throw new RangeError(`Relative humidity must be between 0 and 100 percent, received ${humidity}`);
  }
  
  if (temperature < -80 || temperature > 60) {
    throw new RangeError(`Temperature must be between -80°C and 60°C for reliable dew point calculation, received ${temperature}°C`);
  }

  const a = 17.27;
  const b = 237.7;
  
  const alpha = Math.log(humidity / 100) + (a * temperature) / (b + temperature);
  const dewPoint = (b * alpha) / (a - alpha) as Celsius;
  
  return {
    dewPoint,
    method: "Magnus-Tetens"
  } satisfies DewPointResult;
}

/**
 * Estimate frost point using empirical approximation for near-freezing conditions.
 * Formula: frostPoint ≈ dewPoint - (0.36 × (temperature - dewPoint))
 * 
 * @param temperature - Air temperature in degrees Celsius
 * @param dewPoint - Calculated dew point temperature in degrees Celsius
 * @returns Frost point estimation with reference dew point
 * @throws {RangeError} If temperature exceeds 10°C where approximation becomes unreliable
 * @example
 * const frost = estimateFrostPoint(2.0 as Celsius, -2.5 as Celsius);
 * console.log(frost.frostPoint); // Estimated frost point temperature
 */
export function estimateFrostPoint(temperature: Celsius, dewPoint: Celsius): FrostPointResult {
  if (temperature > 10) {
    throw new RangeError(`Frost point estimation is unreliable above 10°C, received ${temperature}°C`);
  }
  
  const frostPoint = (dewPoint - 0.36 * (temperature - dewPoint)) as Celsius;
  
  return {
    frostPoint,
    dewPoint
  } satisfies FrostPointResult;
}

/**
 * Input entry for GDD accumulation without pre-calculated contribution.
 */
interface GddInputEntry {
  readonly date: string;
  readonly minTemp: Celsius;
  readonly maxTemp: Celsius;
}

/**
 * Accumulate Growing Degree Days using the simple average method.
 * Daily contribution: max(0, ((Tmax + Tmin) / 2) - Tbase)
 * 
 * @param entries - Daily temperature records with date and min/max values
 * @param config - Accumulation configuration with base temperature and optional date range
 * @returns Total accumulated GDD with daily breakdown and running totals by date
 * @throws {RangeError} If base temperature is invalid or minTemp exceeds maxTemp
 * @throws {Error} If date strings are malformed or entries are empty
 * @example
 * const entries = [
 *   { date: "2024-03-15", minTemp: 8 as Celsius, maxTemp: 18 as Celsius },
 *   { date: "2024-03-16", minTemp: 10 as Celsius, maxTemp: 20 as Celsius }
 * ];
 * const result = accumulateGdd(entries, { 
 *   baseTemperature: 10 as Celsius, 
 *   startDate: "2024-03-01" 
 * });
 */
export function accumulateGdd(
  entries: ReadonlyArray<GddInputEntry>,
  config: GddAccumulatorConfig
): GddAccumulatorResult {
  const { baseTemperature, maxTemperatureCap, startDate, endDate } = config;
  
  if (baseTemperature < -10 || baseTemperature > 30) {
    throw new RangeError(`Base temperature must be between -10°C and 30°C, received ${baseTemperature}°C`);
  }
  
  const periodStart = new Date(startDate);
  if (isNaN(periodStart.getTime())) {
    throw new Error(`Invalid start date format: ${startDate}, expected ISO 8601 (YYYY-MM-DD)`);
  }
  
  const periodEnd = endDate ? new Date(endDate) : null;
  if (endDate && (periodEnd === null || isNaN(periodEnd.getTime()))) {
    throw new Error(`Invalid end date format: ${endDate}, expected ISO 8601 (YYYY-MM-DD)`);
  }
  
  if (entries.length === 0) {
    return {
      totalGdd: 0,
      entries: [],
      accumulatedByDate: {}
    } satisfies GddAccumulatorResult;
  }
  
  const filtered = entries.filter(entry => {
    const current = new Date(entry.date);
    if (isNaN(current.getTime())) {
      throw new Error(`Invalid date in entry: ${entry.date}`);
    }
    if (current < periodStart) return false;
    if (periodEnd && current > periodEnd) return false;
    return true;
  });
  
  const chronological = [...filtered].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  let runningTotal = 0;
  const processedEntries: GrowingDegreeDayEntry[] = [];
  const accumulatedByDate: Record<string, number> = {};
  
  for (const record of chronological) {
    if (record.minTemp > record.maxTemp) {
      throw new RangeError(
        `Minimum temperature (${record.minTemp}°C) cannot exceed maximum (${record.maxTemp}°C) for date ${record.date}`
      );
    }
    
    let dailyAverage = (record.maxTemp + record.minTemp) / 2;
    
    if (maxTemperatureCap !== undefined && dailyAverage > maxTemperatureCap) {
      dailyAverage = maxTemperatureCap;
    }
    
    const contribution = Math.max(0, dailyAverage - baseTemperature);
    runningTotal += contribution;
    
    processedEntries.push({
      date: record.date,
      minTemp: record.minTemp,
      maxTemp: record.maxTemp,
      contribution
    });
    
    accumulatedByDate[record.date] = runningTotal;
  }
  
  return {
    totalGdd: runningTotal,
    entries: processedEntries,
    accumulatedByDate
  } satisfies GddAccumulatorResult;
}