export type PollutantId = 'PM2_5' | 'PM10' | 'NO2' | 'SO2' | 'CO' | 'O3' | 'NH3' | 'PB';

export interface LocationResult {
  id: string;
  name: string;
  admin1?: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface PollutantReading {
  pollutant: PollutantId;
  value: number | null;
  unit: 'µg/m³' | 'mg/m³';
  averagingPeriodHours: number;
  validHoursCount?: number;
  timestamp: string;
  isModelForecast: boolean;
}

export interface HourlyAirQualityPoint {
  timestamp: string;
  pm2_5: number | null;
  pm10: number | null;
  no2: number | null;
  so2: number | null;
  o3: number | null;
  co: number | null; // in µg/m³ from Open-Meteo; converted to mg/m³ for CPCB
  isForecast: boolean;
}

export interface ModelForecastData {
  provider: string;
  modelName: string;
  spatialResolutionNote: string;
  temporalResolutionNote: string;
  timezone: string;
  retrievedAt: string;
  location: LocationResult;
  current: {
    timestamp: string | null;
    pm2_5: number | null;
    pm10: number | null;
    no2: number | null;
    so2: number | null;
    o3: number | null;
    co: number | null;
  };
  hourly: HourlyAirQualityPoint[];
  limitations: string[];
  isDemo: boolean;
  error?: string;
}

export type CpcbAqiCategory =
  | 'Good'
  | 'Satisfactory'
  | 'Moderately Polluted'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export interface CpcbSubIndexResult {
  pollutant: PollutantId;
  concentration: number;
  unit: 'µg/m³' | 'mg/m³';
  averagingPeriodHours: number;
  validHours: number;
  minHoursRequired: number;
  metHoursRequirement: boolean;
  subIndex: number | null;
  category: CpcbAqiCategory | null;
  reason?: string;
}

export interface CpcbAqiResult {
  status: 'valid' | 'insufficient_data';
  aqi: number | null;
  category: CpcbAqiCategory | null;
  dominantPollutant: PollutantId | null;
  message: string;
  subIndices: CpcbSubIndexResult[];
  validationErrors: string[];
  calculatedAt: string;
  methodology: string;
}

export interface StationObservationData {
  available: boolean;
  statusMessage: string;
  provider: string;
  stationName?: string;
  stationLocation?: string;
  observedAt?: string;
  timezone?: string;
  pollutants: Partial<Record<PollutantId, PollutantReading>>;
  aqi: CpcbAqiResult;
  isDemo: boolean;
}

export type HouseholdType = 'family' | 'couple' | 'individual' | 'multi_generational';
export type ExercisePreference = 'morning_outdoor' | 'evening_outdoor' | 'indoor_flexible' | 'none';
export type CommuteMode = 'public_transit' | 'two_wheeler' | 'car' | 'walk_cycle' | 'work_from_home';

export interface HouseholdPreferences {
  id: string;
  city: string;
  location?: LocationResult;
  householdType: HouseholdType;
  wakeTime: string;
  schoolOrWorkStart: string;
  schoolOrWorkEnd: string;
  commuteMode: CommuteMode;
  commuteTime: string;
  exercisePreference: ExercisePreference;
  considerations: {
    schoolChildren: boolean;
    olderAdults: boolean;
    outdoorWorkers: boolean;
  };
  updatedAt: string;
}

export type RecommendationPeriod = 'morning' | 'indoor' | 'school' | 'evening';
export type RecommendationPriority = 'high' | 'medium' | 'low';

export interface Recommendation {
  id: string;
  period: RecommendationPeriod;
  title: string;
  recommendedAction: string;
  reason: string;
  priority: RecommendationPriority;
  audience: string;
  dataBasis: string;
  supportingSource: string;
  validityPeriod: string;
  generatedBy: 'deterministic' | 'gemini-assisted';
}

export interface DailyPlanResponse {
  recommendations: Recommendation[];
  summary: string;
  usedFallback: boolean;
  aiStatusMessage: string;
  disclaimer: string;
  generatedAt: string;
  dataBasisSummary: string;
}

export interface IndoorChecklistItem {
  id: string;
  category: 'smoke' | 'cooking' | 'cleaning' | 'ventilation';
  title: string;
  description: string;
  sourceReference: string;
  completed: boolean;
  reminderLabel: string;
}

export type CommunityType = 'family' | 'school' | 'apartment';
export type CommunityRole = 'admin' | 'member' | 'school_coordinator';

export interface Community {
  id: string;
  name: string;
  type: CommunityType;
  city: string;
  description: string;
  memberCount: number;
  isDemo: boolean;
  createdAt: string;
}

export interface CommunityAction {
  id: string;
  communityId: string;
  title: string;
  description: string;
  category: 'no_idling' | 'carpool' | 'waste_prevention' | 'indoor_activity' | 'awareness';
  participantsCount: number;
  completedCount: number;
  joinedByUser: boolean;
  completedByUser: boolean;
  status: 'active' | 'completed';
  isDemo: boolean;
  createdAt: string;
}

export interface CommunityDashboardResponse {
  communities: Community[];
  actions: CommunityAction[];
  participationTrends: Array<{ label: string; participants: number; completed: number }>;
  isDemo: boolean;
  persistenceMode: 'local_file' | 'demo_fixture';
}

export interface AiExplainRequest {
  question: string;
  locationName: string;
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
  preferences?: HouseholdPreferences;
}

export interface AiExplainResponse {
  answer: string;
  keyPoints: string[];
  uncertaintyNote: string;
  sources: string[];
  medicalDisclaimer: string;
  usedFallback: boolean;
  generatedAt: string;
}
