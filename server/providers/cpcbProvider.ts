import type { LocationResult, StationObservationData } from '../../shared/types.js';
import { calculateCpcbAqi, type PollutantObservationInput } from '../services/cpcbAqi.js';

export interface CpcbObservationProvider {
  fetchObservations(location: LocationResult): Promise<StationObservationData>;
}

export class DefaultCpcbProvider implements CpcbObservationProvider {
  async fetchObservations(location: LocationResult): Promise<StationObservationData> {
    const apiUrl = process.env.CPCB_API_URL?.trim();
    const apiKey = process.env.CPCB_API_KEY?.trim();

    if (!apiUrl) {
      return {
        available: false,
        statusMessage:
          'Official monitoring-station observations are currently unavailable. Model-based air-quality information is shown separately.',
        provider: 'CPCB Official Station Adapter (Not Configured)',
        pollutants: {},
        aqi: calculateCpcbAqi([]),
        isDemo: false,
      };
    }

    // Extensible hook for an authorized CPCB-compatible endpoint when configured
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const url = new URL(apiUrl);
      url.searchParams.set('lat', String(location.latitude));
      url.searchParams.set('lon', String(location.longitude));
      url.searchParams.set('city', location.name);

      const headers: Record<string, string> = { Accept: 'application/json' };
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }

      const res = await fetch(url.toString(), { signal: controller.signal, headers });
      if (!res.ok) {
        throw new Error(`CPCB feed returned HTTP ${res.status}`);
      }

      const payload = (await res.json()) as {
        stationName?: string;
        stationLocation?: string;
        observedAt?: string;
        timezone?: string;
        measurements?: PollutantObservationInput[];
      };

      const measurements = payload.measurements ?? [];
      const aqi = calculateCpcbAqi(measurements);
      const pollutants: StationObservationData['pollutants'] = {};
      for (const m of measurements) {
        pollutants[m.pollutant] = {
          pollutant: m.pollutant,
          value: m.concentration,
          unit: m.unit,
          averagingPeriodHours: m.averagingPeriodHours,
          validHoursCount: m.validHours,
          timestamp: payload.observedAt ?? new Date().toISOString(),
          isModelForecast: false,
        };
      }

      return {
        available: measurements.length > 0,
        statusMessage:
          measurements.length > 0
            ? `Live station observations from ${payload.stationName ?? 'Authorized CPCB Station'}.`
            : 'Official monitoring-station observations are currently unavailable. Model-based air-quality information is shown separately.',
        provider: 'CPCB Authorized Monitoring Feed',
        stationName: payload.stationName,
        stationLocation: payload.stationLocation,
        observedAt: payload.observedAt,
        timezone: payload.timezone ?? location.timezone,
        pollutants,
        aqi,
        isDemo: false,
      };
    } catch {
      return {
        available: false,
        statusMessage:
          'Official monitoring-station observations are currently unavailable. Model-based air-quality information is shown separately.',
        provider: 'CPCB Official Station Adapter',
        pollutants: {},
        aqi: calculateCpcbAqi([]),
        isDemo: false,
      };
    } finally {
      clearTimeout(timer);
    }
  }
}

/**
 * Clearly labelled illustrative demonstration fixture for the Delhi household & school scenario.
 * Never presented as live monitoring data.
 */
export function getDemoDelhiStationObservation(): StationObservationData {
  const observedAt = '2026-11-30T06:00:00+05:30';
  const inputs: PollutantObservationInput[] = [
    { pollutant: 'PM2_5', concentration: 148, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 22 },
    { pollutant: 'PM10', concentration: 268, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 22 },
    { pollutant: 'NO2', concentration: 74, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 21 },
    { pollutant: 'SO2', concentration: 18, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 20 },
    { pollutant: 'CO', concentration: 1.9, unit: 'mg/m³', averagingPeriodHours: 8, validHours: 20 },
    { pollutant: 'O3', concentration: 42, unit: 'µg/m³', averagingPeriodHours: 8, validHours: 19 },
  ];

  const aqi = calculateCpcbAqi(inputs);
  const pollutants: StationObservationData['pollutants'] = {};
  for (const m of inputs) {
    pollutants[m.pollutant] = {
      pollutant: m.pollutant,
      value: m.concentration,
      unit: m.unit,
      averagingPeriodHours: m.averagingPeriodHours,
      validHoursCount: m.validHours,
      timestamp: observedAt,
      isModelForecast: false,
    };
  }

  return {
    available: true,
    statusMessage:
      'DEMO FIXTURE: Illustrative Delhi winter station observation scenario (not live CPCB feed).',
    provider: 'AirCircle Demo Fixture (CPCB Methodology)',
    stationName: 'R.K. Puram Sector-2 (Illustrative Demo Station)',
    stationLocation: 'New Delhi, India',
    observedAt,
    timezone: 'Asia/Kolkata',
    pollutants,
    aqi,
    isDemo: true,
  };
}
