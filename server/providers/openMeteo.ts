import type { HourlyAirQualityPoint, LocationResult, ModelForecastData } from '../../shared/types.js';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const geocodeCache = new Map<string, CacheEntry<LocationResult[]>>();
const forecastCache = new Map<string, CacheEntry<ModelForecastData>>();

const GEOCODE_TTL_MS = 10 * 60 * 1000;
const FORECAST_TTL_MS = 5 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;

async function fetchJsonWithTimeout(url: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Upstream API responded with HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function searchLocations(query: string): Promise<LocationResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const cacheKey = trimmed.toLowerCase();
  const cached = geocodeCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '8');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const raw = (await fetchJsonWithTimeout(url.toString())) as {
    results?: Array<{
      id?: number;
      name: string;
      admin1?: string;
      country?: string;
      country_code?: string;
      latitude: number;
      longitude: number;
      timezone?: string;
    }>;
  };

  const results: LocationResult[] = (raw.results ?? []).map((item, idx) => ({
    id: String(item.id ?? `${item.latitude}_${item.longitude}_${idx}`),
    name: item.name,
    admin1: item.admin1,
    country: item.country ?? 'Unknown',
    countryCode: item.country_code ?? '',
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone ?? 'UTC',
  }));

  geocodeCache.set(cacheKey, { data: results, expiresAt: Date.now() + GEOCODE_TTL_MS });
  return results;
}

export async function fetchOpenMeteoAirQuality(
  location: LocationResult
): Promise<ModelForecastData> {
  const cacheKey = `${location.latitude.toFixed(3)},${location.longitude.toFixed(3)}`;
  const cached = forecastCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const url = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
  url.searchParams.set('latitude', String(location.latitude));
  url.searchParams.set('longitude', String(location.longitude));
  url.searchParams.set(
    'hourly',
    'pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone'
  );
  url.searchParams.set(
    'current',
    'pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone'
  );
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('past_days', '1');
  url.searchParams.set('forecast_days', '3');

  const raw = (await fetchJsonWithTimeout(url.toString())) as {
    timezone?: string;
    current?: {
      time?: string;
      pm2_5?: number | null;
      pm10?: number | null;
      nitrogen_dioxide?: number | null;
      sulphur_dioxide?: number | null;
      ozone?: number | null;
      carbon_monoxide?: number | null;
    };
    hourly?: {
      time?: string[];
      pm2_5?: Array<number | null>;
      pm10?: Array<number | null>;
      nitrogen_dioxide?: Array<number | null>;
      sulphur_dioxide?: Array<number | null>;
      ozone?: Array<number | null>;
      carbon_monoxide?: Array<number | null>;
    };
  };

  const times = raw.hourly?.time ?? [];
  const nowIso = raw.current?.time ?? new Date().toISOString();

  const hourly: HourlyAirQualityPoint[] = times.map((timestamp, i) => ({
    timestamp,
    pm2_5: raw.hourly?.pm2_5?.[i] ?? null,
    pm10: raw.hourly?.pm10?.[i] ?? null,
    no2: raw.hourly?.nitrogen_dioxide?.[i] ?? null,
    so2: raw.hourly?.sulphur_dioxide?.[i] ?? null,
    o3: raw.hourly?.ozone?.[i] ?? null,
    co: raw.hourly?.carbon_monoxide?.[i] ?? null,
    isForecast: timestamp > nowIso,
  }));

  const isIndia =
    location.countryCode.toUpperCase() === 'IN' ||
    location.country.toLowerCase() === 'india';

  const result: ModelForecastData = {
    provider: 'Open-Meteo Air Quality API',
    modelName: isIndia
      ? 'Copernicus CAMS Global Atmospheric Composition Forecast'
      : 'Copernicus CAMS Regional / Global Air Quality Model',
    spatialResolutionNote: isIndia
      ? 'Approximately 45 km grid resolution (CAMS global) — represents regional/city-scale conditions, not street-level sensors.'
      : 'Regional/global atmospheric model grid — does not represent street-level or indoor air quality.',
    temporalResolutionNote: isIndia
      ? '3-hourly CAMS global model output interpolated to hourly steps.'
      : 'Hourly model output.',
    timezone: raw.timezone ?? location.timezone ?? 'UTC',
    retrievedAt: new Date().toISOString(),
    location,
    current: {
      timestamp: raw.current?.time ?? null,
      pm2_5: raw.current?.pm2_5 ?? null,
      pm10: raw.current?.pm10 ?? null,
      no2: raw.current?.nitrogen_dioxide ?? null,
      so2: raw.current?.sulphur_dioxide ?? null,
      o3: raw.current?.ozone ?? null,
      co: raw.current?.carbon_monoxide ?? null,
    },
    hourly,
    limitations: [
      'Model-based estimate, not a ground monitoring-station measurement.',
      isIndia
        ? 'For Indian locations, CAMS global forecast has ~45 km spatial resolution and 3-hourly base updates.'
        : 'Spatial averaging smooths out localized traffic, construction, and biomass-burning hotspots.',
      'Cannot be used directly to compute an official Indian CPCB National AQI.',
    ],
    isDemo: false,
  };

  forecastCache.set(cacheKey, { data: result, expiresAt: Date.now() + FORECAST_TTL_MS });
  return result;
}
