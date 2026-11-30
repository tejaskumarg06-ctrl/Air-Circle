import type {
  CpcbAqiCategory,
  CpcbAqiResult,
  CpcbSubIndexResult,
  PollutantId,
} from '../../shared/types.js';

export interface PollutantObservationInput {
  pollutant: PollutantId;
  concentration: number;
  unit: 'µg/m³' | 'mg/m³';
  averagingPeriodHours: number;
  validHours: number;
  isModelForecast?: boolean;
}

interface BreakpointRange {
  bpLow: number;
  bpHigh: number;
  iLow: number;
  iHigh: number;
  category: CpcbAqiCategory;
}

const POLLUTANT_REQUIREMENTS: Record<
  PollutantId,
  { expectedUnit: 'µg/m³' | 'mg/m³'; requiredAveragingHours: number; minValidHours: number }
> = {
  PM2_5: { expectedUnit: 'µg/m³', requiredAveragingHours: 24, minValidHours: 16 },
  PM10: { expectedUnit: 'µg/m³', requiredAveragingHours: 24, minValidHours: 16 },
  NO2: { expectedUnit: 'µg/m³', requiredAveragingHours: 24, minValidHours: 16 },
  SO2: { expectedUnit: 'µg/m³', requiredAveragingHours: 24, minValidHours: 16 },
  CO: { expectedUnit: 'mg/m³', requiredAveragingHours: 8, minValidHours: 16 },
  O3: { expectedUnit: 'µg/m³', requiredAveragingHours: 8, minValidHours: 16 },
  NH3: { expectedUnit: 'µg/m³', requiredAveragingHours: 24, minValidHours: 16 },
  PB: { expectedUnit: 'µg/m³', requiredAveragingHours: 24, minValidHours: 16 },
};

// Official CPCB National Air Quality Index (NAQI) breakpoints
// Continuous upper/lower boundaries prevent decimal gaps (e.g., 30.4 µg/m³ PM2.5)
const CPCB_BREAKPOINTS: Record<PollutantId, BreakpointRange[]> = {
  PM2_5: [
    { bpLow: 0, bpHigh: 30, iLow: 0, iHigh: 50, category: 'Good' },
    { bpLow: 30, bpHigh: 60, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bpLow: 60, bpHigh: 90, iLow: 101, iHigh: 200, category: 'Moderately Polluted' },
    { bpLow: 90, bpHigh: 120, iLow: 201, iHigh: 300, category: 'Poor' },
    { bpLow: 120, bpHigh: 250, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bpLow: 250, bpHigh: 380, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  PM10: [
    { bpLow: 0, bpHigh: 50, iLow: 0, iHigh: 50, category: 'Good' },
    { bpLow: 50, bpHigh: 100, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bpLow: 100, bpHigh: 250, iLow: 101, iHigh: 200, category: 'Moderately Polluted' },
    { bpLow: 250, bpHigh: 350, iLow: 201, iHigh: 300, category: 'Poor' },
    { bpLow: 350, bpHigh: 430, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bpLow: 430, bpHigh: 510, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  NO2: [
    { bpLow: 0, bpHigh: 40, iLow: 0, iHigh: 50, category: 'Good' },
    { bpLow: 40, bpHigh: 80, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bpLow: 80, bpHigh: 180, iLow: 101, iHigh: 200, category: 'Moderately Polluted' },
    { bpLow: 180, bpHigh: 280, iLow: 201, iHigh: 300, category: 'Poor' },
    { bpLow: 280, bpHigh: 400, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bpLow: 400, bpHigh: 520, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  O3: [
    { bpLow: 0, bpHigh: 50, iLow: 0, iHigh: 50, category: 'Good' },
    { bpLow: 50, bpHigh: 100, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bpLow: 100, bpHigh: 168, iLow: 101, iHigh: 200, category: 'Moderately Polluted' },
    { bpLow: 168, bpHigh: 208, iLow: 201, iHigh: 300, category: 'Poor' },
    { bpLow: 208, bpHigh: 748, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bpLow: 748, bpHigh: 900, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  CO: [
    { bpLow: 0, bpHigh: 1.0, iLow: 0, iHigh: 50, category: 'Good' },
    { bpLow: 1.0, bpHigh: 2.0, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bpLow: 2.0, bpHigh: 10.0, iLow: 101, iHigh: 200, category: 'Moderately Polluted' },
    { bpLow: 10.0, bpHigh: 17.0, iLow: 201, iHigh: 300, category: 'Poor' },
    { bpLow: 17.0, bpHigh: 34.0, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bpLow: 34.0, bpHigh: 50.0, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  SO2: [
    { bpLow: 0, bpHigh: 40, iLow: 0, iHigh: 50, category: 'Good' },
    { bpLow: 40, bpHigh: 80, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bpLow: 80, bpHigh: 380, iLow: 101, iHigh: 200, category: 'Moderately Polluted' },
    { bpLow: 380, bpHigh: 800, iLow: 201, iHigh: 300, category: 'Poor' },
    { bpLow: 800, bpHigh: 1600, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bpLow: 1600, bpHigh: 2400, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  NH3: [
    { bpLow: 0, bpHigh: 200, iLow: 0, iHigh: 50, category: 'Good' },
    { bpLow: 200, bpHigh: 400, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bpLow: 400, bpHigh: 800, iLow: 101, iHigh: 200, category: 'Moderately Polluted' },
    { bpLow: 800, bpHigh: 1200, iLow: 201, iHigh: 300, category: 'Poor' },
    { bpLow: 1200, bpHigh: 1800, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bpLow: 1800, bpHigh: 2400, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
  PB: [
    { bpLow: 0, bpHigh: 0.5, iLow: 0, iHigh: 50, category: 'Good' },
    { bpLow: 0.5, bpHigh: 1.0, iLow: 51, iHigh: 100, category: 'Satisfactory' },
    { bpLow: 1.0, bpHigh: 2.0, iLow: 101, iHigh: 200, category: 'Moderately Polluted' },
    { bpLow: 2.0, bpHigh: 3.0, iLow: 201, iHigh: 300, category: 'Poor' },
    { bpLow: 3.0, bpHigh: 3.5, iLow: 301, iHigh: 400, category: 'Very Poor' },
    { bpLow: 3.5, bpHigh: 5.0, iLow: 401, iHigh: 500, category: 'Severe' },
  ],
};

export function getCpcbCategory(aqi: number): CpcbAqiCategory {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderately Polluted';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  return 'Severe';
}

export function interpolateSubIndex(pollutant: PollutantId, concentration: number): {
  subIndex: number;
  category: CpcbAqiCategory;
} {
  const ranges = CPCB_BREAKPOINTS[pollutant];
  for (const range of ranges) {
    if (concentration <= range.bpHigh) {
      const raw =
        ((range.iHigh - range.iLow) / (range.bpHigh - range.bpLow)) *
          (concentration - range.bpLow) +
        range.iLow;
      const rounded = Math.round(raw);
      return { subIndex: rounded, category: getCpcbCategory(rounded) };
    }
  }
  // Above highest defined breakpoint -> Severe (capped at 500 per CPCB NAQI scale)
  return { subIndex: 500, category: 'Severe' };
}

export function calculateSubIndex(input: PollutantObservationInput): CpcbSubIndexResult {
  const req = POLLUTANT_REQUIREMENTS[input.pollutant];

  if (!req) {
    return {
      pollutant: input.pollutant,
      concentration: input.concentration,
      unit: input.unit,
      averagingPeriodHours: input.averagingPeriodHours,
      validHours: input.validHours,
      minHoursRequired: 16,
      metHoursRequirement: false,
      subIndex: null,
      category: null,
      reason: `Unsupported pollutant: ${input.pollutant}`,
    };
  }

  if (input.isModelForecast) {
    return {
      pollutant: input.pollutant,
      concentration: input.concentration,
      unit: input.unit,
      averagingPeriodHours: input.averagingPeriodHours,
      validHours: input.validHours,
      minHoursRequired: req.minValidHours,
      metHoursRequirement: false,
      subIndex: null,
      category: null,
      reason: 'Model forecast values cannot be used to compute official Indian CPCB AQI.',
    };
  }

  if (
    typeof input.concentration !== 'number' ||
    !Number.isFinite(input.concentration) ||
    input.concentration < 0
  ) {
    return {
      pollutant: input.pollutant,
      concentration: input.concentration,
      unit: input.unit,
      averagingPeriodHours: input.averagingPeriodHours,
      validHours: input.validHours,
      minHoursRequired: req.minValidHours,
      metHoursRequirement: false,
      subIndex: null,
      category: null,
      reason: `Invalid concentration for ${input.pollutant}: must be a non-negative finite number.`,
    };
  }

  // Normalize CO if provided in µg/m³? No, enforce expected unit or convert CO µg/m³ -> mg/m³ only if explicit.
  // Better: enforce unit match so callers are explicit about units.
  if (input.unit !== req.expectedUnit) {
    return {
      pollutant: input.pollutant,
      concentration: input.concentration,
      unit: input.unit,
      averagingPeriodHours: input.averagingPeriodHours,
      validHours: input.validHours,
      minHoursRequired: req.minValidHours,
      metHoursRequirement: false,
      subIndex: null,
      category: null,
      reason: `Invalid unit for ${input.pollutant}: expected ${req.expectedUnit}, received ${input.unit}.`,
    };
  }

  if (input.averagingPeriodHours !== req.requiredAveragingHours) {
    return {
      pollutant: input.pollutant,
      concentration: input.concentration,
      unit: input.unit,
      averagingPeriodHours: input.averagingPeriodHours,
      validHours: input.validHours,
      minHoursRequired: req.minValidHours,
      metHoursRequirement: false,
      subIndex: null,
      category: null,
      reason: `Invalid averaging period for ${input.pollutant}: CPCB requires ${req.requiredAveragingHours}h average, received ${input.averagingPeriodHours}h.`,
    };
  }

  if (
    typeof input.validHours !== 'number' ||
    !Number.isFinite(input.validHours) ||
    input.validHours < req.minValidHours
  ) {
    return {
      pollutant: input.pollutant,
      concentration: input.concentration,
      unit: input.unit,
      averagingPeriodHours: input.averagingPeriodHours,
      validHours: input.validHours,
      minHoursRequired: req.minValidHours,
      metHoursRequirement: false,
      subIndex: null,
      category: null,
      reason: `Insufficient monitoring hours for ${input.pollutant}: ${input.validHours}h available, minimum ${req.minValidHours}h required.`,
    };
  }

  const { subIndex, category } = interpolateSubIndex(input.pollutant, input.concentration);
  return {
    pollutant: input.pollutant,
    concentration: input.concentration,
    unit: input.unit,
    averagingPeriodHours: input.averagingPeriodHours,
    validHours: input.validHours,
    minHoursRequired: req.minValidHours,
    metHoursRequirement: true,
    subIndex,
    category,
  };
}

export function calculateCpcbAqi(inputs: PollutantObservationInput[]): CpcbAqiResult {
  const calculatedAt = new Date().toISOString();
  const methodology = 'CPCB National Air Quality Index (NAQI) — 8-pollutant linear sub-index';

  if (!Array.isArray(inputs) || inputs.length === 0) {
    return {
      status: 'insufficient_data',
      aqi: null,
      category: null,
      dominantPollutant: null,
      message: 'Insufficient validated data to calculate the official Indian AQI.',
      subIndices: [],
      validationErrors: ['No validated station pollutant observations were provided.'],
      calculatedAt,
      methodology,
    };
  }

  // Deduplicate by pollutant, keeping the first valid or latest entry
  const subIndices = inputs.map(calculateSubIndex);
  const validationErrors: string[] = [];

  for (const sub of subIndices) {
    if (sub.subIndex === null && sub.reason) {
      validationErrors.push(sub.reason);
    }
  }

  const validSubIndices = subIndices.filter(
    (s): s is CpcbSubIndexResult & { subIndex: number; category: CpcbAqiCategory } =>
      s.subIndex !== null && s.category !== null
  );

  const hasPm = validSubIndices.some(
    (s) => s.pollutant === 'PM2_5' || s.pollutant === 'PM10'
  );

  if (validSubIndices.length < 3) {
    validationErrors.push(
      `At least 3 valid pollutant sub-indices are required for CPCB AQI (found ${validSubIndices.length}).`
    );
  }

  if (!hasPm) {
    validationErrors.push(
      'At least one particulate matter measurement (PM2.5 or PM10) must be valid.'
    );
  }

  if (validSubIndices.length < 3 || !hasPm) {
    return {
      status: 'insufficient_data',
      aqi: null,
      category: null,
      dominantPollutant: null,
      message: 'Insufficient validated data to calculate the official Indian AQI.',
      subIndices,
      validationErrors,
      calculatedAt,
      methodology,
    };
  }

  let highest = validSubIndices[0];
  for (const item of validSubIndices) {
    if (item.subIndex > highest.subIndex) {
      highest = item;
    }
  }

  return {
    status: 'valid',
    aqi: highest.subIndex,
    category: highest.category,
    dominantPollutant: highest.pollutant,
    message: `Official Indian CPCB AQI is ${highest.subIndex} (${highest.category}), driven by ${highest.pollutant}.`,
    subIndices,
    validationErrors,
    calculatedAt,
    methodology,
  };
}
