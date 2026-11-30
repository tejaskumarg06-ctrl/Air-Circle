import type {
  AiExplainResponse,
  Community,
  CommunityAction,
  CommunityDashboardResponse,
  CommunityRole,
  CpcbAqiResult,
  DailyPlanResponse,
  HouseholdPreferences,
  IndoorChecklistItem,
  LocationResult,
  ModelForecastData,
  StationObservationData,
} from '../../shared/types';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('BACKEND_UNAVAILABLE');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function searchLocationsApi(query: string): Promise<LocationResult[]> {
  try {
    const data = await requestJson<{ results: LocationResult[] }>(
      `/api/locations/search?q=${encodeURIComponent(query)}`
    );
    return data.results;
  } catch (err) {
    if (err instanceof Error && err.message === 'BACKEND_UNAVAILABLE') {
      const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
      url.searchParams.set('name', query.trim());
      url.searchParams.set('count', '8');
      url.searchParams.set('language', 'en');
      url.searchParams.set('format', 'json');
      const res = await fetch(url.toString());
      const raw = (await res.json()) as {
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
      return (raw.results ?? []).map((item, idx) => ({
        id: String(item.id ?? `${item.latitude}_${item.longitude}_${idx}`),
        name: item.name,
        admin1: item.admin1,
        country: item.country ?? 'Unknown',
        countryCode: item.country_code ?? '',
        latitude: item.latitude,
        longitude: item.longitude,
        timezone: item.timezone ?? 'UTC',
      }));
    }
    throw err;
  }
}

export async function fetchAirQualityApi(
  location: LocationResult,
  isDemo: boolean
): Promise<{
  forecast: ModelForecastData | null;
  observations: StationObservationData;
  isDemo: boolean;
}> {
  const params = new URLSearchParams({
    lat: String(location.latitude),
    lon: String(location.longitude),
    name: location.name,
    country: location.country,
    countryCode: location.countryCode,
    timezone: location.timezone,
    demo: String(isDemo),
  });
  if (location.admin1) params.set('admin1', location.admin1);
  try {
    return await requestJson(`/api/air-quality?${params.toString()}`);
  } catch (err) {
    if (err instanceof Error && err.message === 'BACKEND_UNAVAILABLE') {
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
      const res = await fetch(url.toString());
      const raw = (await res.json()) as {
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
      const hourly = times.map((timestamp, i) => ({
        timestamp,
        pm2_5: raw.hourly?.pm2_5?.[i] ?? null,
        pm10: raw.hourly?.pm10?.[i] ?? null,
        no2: raw.hourly?.nitrogen_dioxide?.[i] ?? null,
        so2: raw.hourly?.sulphur_dioxide?.[i] ?? null,
        o3: raw.hourly?.ozone?.[i] ?? null,
        co: raw.hourly?.carbon_monoxide?.[i] ?? null,
        isForecast: timestamp > nowIso,
      }));
      const forecast: ModelForecastData = {
        provider: 'Open-Meteo Air Quality API',
        modelName: 'Copernicus CAMS Global Atmospheric Composition Forecast',
        spatialResolutionNote:
          'Approximately 45 km grid resolution (CAMS global) — represents regional/city-scale conditions, not street-level sensors.',
        temporalResolutionNote: '3-hourly CAMS global model output interpolated to hourly steps.',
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
          'For Indian locations, CAMS global forecast has ~45 km spatial resolution and 3-hourly base updates.',
        ],
        isDemo: false,
      };
      const observations: StationObservationData = {
        available: false,
        statusMessage:
          'Official monitoring-station observations are currently unavailable. Model-based air-quality information is shown separately.',
        provider: 'CPCB Official Station Adapter',
        pollutants: {},
        aqi: {
          status: 'insufficient_data',
          aqi: null,
          category: null,
          dominantPollutant: null,
          message: 'Insufficient validated data to calculate the official Indian AQI.',
          subIndices: [],
          validationErrors: ['No live CPCB station feed configured.'],
          calculatedAt: new Date().toISOString(),
          methodology: 'CPCB National Air Quality Index (NAQI)',
        },
        isDemo: false,
      };
      return { forecast, observations, isDemo: false };
    }
    throw err;
  }
}

export async function fetchHouseholdPreferencesApi(): Promise<HouseholdPreferences> {
  return requestJson('/api/household/preferences');
}

export async function saveHouseholdPreferencesApi(
  prefs: Omit<HouseholdPreferences, 'id' | 'updatedAt'>
): Promise<HouseholdPreferences> {
  return requestJson('/api/household/preferences', {
    method: 'PUT',
    body: JSON.stringify(prefs),
  });
}

export async function resetHouseholdPreferencesApi(): Promise<HouseholdPreferences> {
  return requestJson('/api/household/preferences', { method: 'DELETE' });
}

export async function generateDailyPlanApi(payload: {
  preferences: HouseholdPreferences;
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
}): Promise<DailyPlanResponse> {
  return requestJson('/api/ai/plan', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchIndoorChecklistApi(): Promise<IndoorChecklistItem[]> {
  const data = await requestJson<{ items: IndoorChecklistItem[] }>('/api/indoor/checklist');
  return data.items;
}

export async function toggleIndoorChecklistApi(
  id: string,
  completed: boolean
): Promise<IndoorChecklistItem[]> {
  const data = await requestJson<{ items: IndoorChecklistItem[] }>(
    `/api/indoor/checklist/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }
  );
  return data.items;
}

export async function fetchCommunityDashboardApi(): Promise<CommunityDashboardResponse> {
  return requestJson('/api/community');
}

export async function createCommunityApi(
  payload: Pick<Community, 'name' | 'type' | 'city' | 'description'>,
  role: CommunityRole
): Promise<Community> {
  return requestJson('/api/community', {
    method: 'POST',
    headers: { 'x-aircircle-role': role },
    body: JSON.stringify(payload),
  });
}

export async function createCommunityActionApi(
  payload: Pick<CommunityAction, 'communityId' | 'title' | 'description' | 'category'>,
  role: CommunityRole
): Promise<CommunityAction> {
  return requestJson('/api/community/actions', {
    method: 'POST',
    headers: { 'x-aircircle-role': role },
    body: JSON.stringify(payload),
  });
}

export async function updateCommunityActionApi(
  id: string,
  operation: 'join' | 'leave' | 'complete' | 'uncomplete' | 'close',
  role: CommunityRole
): Promise<CommunityAction> {
  return requestJson(`/api/community/actions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'x-aircircle-role': role },
    body: JSON.stringify({ operation }),
  });
}

export async function askAirCircleAiApi(payload: {
  question: string;
  locationName: string;
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
}): Promise<AiExplainResponse> {
  return requestJson('/api/ai/explain', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function calculateCpcbAqiApi(
  measurements: Array<{
    pollutant: 'PM2_5' | 'PM10' | 'NO2' | 'SO2' | 'CO' | 'O3' | 'NH3' | 'PB';
    concentration: number;
    unit: 'µg/m³' | 'mg/m³';
    averagingPeriodHours: number;
    validHours: number;
    isModelForecast?: boolean;
  }>
): Promise<CpcbAqiResult> {
  return requestJson('/api/aqi/calculate', {
    method: 'POST',
    body: JSON.stringify({ measurements }),
  });
}
