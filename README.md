# frost-alert 🥶

[![CI](https://github.com/AdametherzLab/frost-alert/actions/workflows/ci.yml/badge.svg)](https://github.com/AdametherzLab/frost-alert/actions) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org/) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Features

- ✅ **Multi-factor risk scoring** — Weighs temperature, humidity, wind, and cloud cover for accurate frost predictions
- ✅ **Dew point & frost point calculations** — Uses the Magnus-Tetens formula for precise condensation analysis
- ✅ **Growing Degree Day tracking** — Accumulate heat units for agricultural planning and crop management
- ✅ **Type-safe meteorology** — Branded types ensure you never confuse Celsius with Fahrenheit or m/s with mph
- ✅ **Zero dependencies** — Lightweight, fast, runs anywhere Bun or Node.js 20+ does

## Installation

```bash
npm install @adametherzlab/frost-alert
# or
bun add @adametherzlab/frost-alert
```

## Quick Start 🚀

```typescript
// REMOVED external import: import { predictFrostRisk, type Celsius, type Percentage, type MetersPerSecond } from "@adametherzlab/frost-alert";

const assessment = predictFrostRisk({
  temperature: -1.5 as Celsius,
  humidity: 88 as Percentage,
  windSpeed: 0.5 as MetersPerSecond,
  cloudCover: 5 as Percentage
});

console.log(assessment.riskLevel); // "high" — time to cover those plants!
```

## API Reference 📚

### `predictFrostRisk(weather: WeatherInput): FrostRiskResult`

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `weather` | `WeatherInput` | Object containing `temperature` (°C), `humidity` (%), `windSpeed` (m/s), and `cloudCover` (%) |

**Returns:** `FrostRiskResult` — Risk level, contributing factors, dew point, frost point, and confidence score.

**Throws:** `RangeError` if humidity or cloud cover outside 0-100, or wind speed negative.

**Example:**
```typescript
const result = predictFrostRisk({
  temperature: 2.0 as Celsius,
  humidity: 75 as Percentage,
  windSpeed: 3.0 as MetersPerSecond,
  cloudCover: 20 as Percentage
});
```

### `calculateDewPoint(temperature: Celsius, humidity: Percentage): DewPointResult`

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `temperature` | `Celsius` | Air temperature in °C |
| `humidity` | `Percentage` | Relative humidity (0-100) |

**Returns:** `DewPointResult` — Dew point temperature and calculation metadata.

**Throws:** `RangeError` if humidity outside 0-100 or extreme temperatures.

**Example:**
```typescript
const dew = calculateDewPoint(15.5 as Celsius, 80 as Percentage);
// dew.dewPoint ≈ 12.1°C
```

### `estimateFrostPoint(temperature: Celsius, dewPoint: Celsius): FrostPointResult`

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `temperature` | `Celsius` | Air temperature (must be ≤ 10°C) |
| `dewPoint` | `Celsius` | Calculated dew point temperature |

**Returns:** `FrostPointResult` — Estimated frost point and reference dew point.

**Throws:** `RangeError` if temperature > 10°C where approximation becomes unreliable.

**Example:**
```typescript
const frost = estimateFrostPoint(2.0 as Celsius, -2.5 as Celsius);
```

### `accumulateGdd(entries: GrowingDegreeDayEntry[], config: GddAccumulatorConfig): GddAccumulatorResult`

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `entries` | `GrowingDegreeDayEntry[]` | Daily min/max temperature records with ISO date strings |
| `config` | `GddAccumulatorConfig` | Base temperature and optional date range filters |

**Returns:** `GddAccumulatorResult` — Total GDD, daily contributions, and running totals.

**Throws:** `RangeError` for invalid base temperature or min > max; `Error` for malformed dates.

**Example:**
```typescript
const gdd = accumulateGdd(
  [{ date: "2024-03-15", minTemp: 8 as Celsius, maxTemp: 18 as Celsius }],
  { baseTemperature: 10 as Celsius }
);
```

## Understanding the Frost Risk Scale 🌡️

The `predictFrostRisk` function returns one of four severity levels:

- **none** — Conditions are safe. Temperature well above freezing or protective factors (wind/clouds) are sufficient.
- **low** — Marginal risk. Light frost possible in isolated pockets, sensitive plants may need monitoring.
- **moderate** — Frost likely. Temperature approaching freezing with favorable conditions for radiative cooling.
- **high** — Severe frost imminent. Clear skies, calm winds, and temperatures below freezing create dangerous conditions for vegetation.

## Growing Degree Days (GDD) Explained 🌱

## Unit Conventions 📏

- **Temperature:** Degrees Celsius (`Celsius`)
- **Wind Speed:** Meters per second (`MetersPerSecond`) — *Note: To convert from km/h, divide by 3.6*
- **Humidity:** Percentage 0-100 (`Percentage`)
- **Cloud Cover:** Percentage 0-100 (`Percentage`)

## Advanced Usage: Farm Guardian 🚜

```typescript
import { 
  predictFrostRisk, 
  accumulateGdd, 
  type Celsius, 
  type Percentage, 
  type MetersPerSecond,
  type GrowingDegreeDayEntry 
} from "@adametherzlab/frost-alert";

// Morning frost check
const frostRisk = predictFrostRisk({
  temperature: 1.2 as Celsius,
  humidity: 90 as Percentage,
  windSpeed: 0.8 as MetersPerSecond,
  cloudCover: 0 as Percentage
});

if (frostRisk.riskLevel === "high") {
  console.warn("Activate frost protection systems!");
}

// Track growing season progress
const seasonData: GrowingDegreeDayEntry[] = [
  { date: "2024-04-01", minTemp: 5 as Celsius, maxTemp: 15 as Celsius },
  { date: "2024-04-02", minTemp: 7 as Celsius, maxTemp: 18 as Celsius }
];

const progress = accumulateGdd(seasonData, { 
  baseTemperature: 10 as Celsius,
  startDate: "2024-04-01"
});

console.log(`Accumulated heat units: ${progress.totalGdd}`);
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT (c) [AdametherzLab](https://github.com/AdametherzLab)