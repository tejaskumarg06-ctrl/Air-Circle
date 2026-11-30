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
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function searchLocationsApi(query: string): Promise<LocationResult[]> {
  const data = await requestJson<{ results: LocationResult[] }>(
    `/api/locations/search?q=${encodeURIComponent(query)}`
  );
  return data.results;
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
  return requestJson(`/api/air-quality?${params.toString()}`);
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
