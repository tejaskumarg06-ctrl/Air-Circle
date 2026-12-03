import type {
  AiExplainResponse,
  Community,
  CommunityAction,
  CommunityDashboardResponse,
  CommunityRole,
  CpcbAqiCategory,
  CpcbAqiResult,
  CpcbSubIndexResult,
  DailyPlanResponse,
  HouseholdPreferences,
  IndoorChecklistItem,
  LocationResult,
  ModelForecastData,
  PollutantId,
  Recommendation,
  StationObservationData,
} from '../../shared/types';

const STORAGE_KEY = 'aircircle_client_store_v1';

const DEMO_DELHI_LOCATION: LocationResult = {
  id: '1273294',
  name: 'New Delhi',
  admin1: 'Delhi',
  country: 'India',
  countryCode: 'IN',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

const DEFAULT_PREFS: HouseholdPreferences = {
  id: 'default-household',
  city: 'New Delhi',
  location: DEMO_DELHI_LOCATION,
  householdType: 'family',
  wakeTime: '06:30',
  schoolOrWorkStart: '08:00',
  schoolOrWorkEnd: '15:30',
  commuteMode: 'public_transit',
  commuteTime: '07:30',
  exercisePreference: 'morning_outdoor',
  considerations: {
    schoolChildren: true,
    olderAdults: true,
    outdoorWorkers: false,
  },
  updatedAt: new Date().toISOString(),
};

const DEFAULT_CHECKLIST: IndoorChecklistItem[] = [
  {
    id: 'indoor-1',
    category: 'smoke',
    title: 'Avoid indoor incense, agarbatti, dhoop, and mosquito coils',
    description:
      'Combustion indoors releases fine particulate matter (PM2.5) and volatile compounds into enclosed rooms.',
    sourceReference: 'NCDC / MoHFW Public Health Advisory on Air Pollution',
    completed: false,
    reminderLabel: 'Morning & evening check',
  },
  {
    id: 'indoor-2',
    category: 'cooking',
    title: 'Run kitchen exhaust fan or open kitchen vent while cooking',
    description:
      'Use local exhaust ventilation during frying or tadka to reduce cooking-related particulate accumulation.',
    sourceReference: 'NCDC Household Air Quality Guidance',
    completed: false,
    reminderLabel: 'Before meal prep',
  },
  {
    id: 'indoor-3',
    category: 'cleaning',
    title: 'Use damp mopping and wet dusting instead of dry sweeping',
    description:
      'Dry brooming resuspends settled dust (PM10/PM2.5) back into breathing zones; damp cloths trap particles.',
    sourceReference: 'NCDC / CPCB Indoor Dust Control Guidance',
    completed: false,
    reminderLabel: 'Daily cleaning',
  },
  {
    id: 'indoor-4',
    category: 'ventilation',
    title: 'Time window ventilation to lower-pollution afternoon hours',
    description:
      'Keep windows closed during early-morning and late-evening pollution peaks; ventilate briefly only when outdoor readings ease.',
    sourceReference: 'NCDC Air Pollution Preparedness Advisory',
    completed: false,
    reminderLabel: 'Mid-afternoon check',
  },
  {
    id: 'indoor-5',
    category: 'smoke',
    title: 'Maintain smoke-free indoor zones (no tobacco or biomass burning)',
    description:
      'Ensure balconies, stairwells, and indoor living areas remain free of tobacco smoke and waste burning.',
    sourceReference: 'MoHFW National Programme on Climate Change & Human Health',
    completed: false,
    reminderLabel: 'Always active',
  },
];

const DEFAULT_COMMUNITIES: Community[] = [
  {
    id: 'comm-delhi-school',
    name: 'Vasant Vihar Public School Clean-Air Circle',
    type: 'school',
    city: 'New Delhi',
    description:
      'Demo school community coordinating parent air-quality alerts, indoor PT alternatives, and no-idling drop-off zones.',
    memberCount: 142,
    isDemo: true,
    createdAt: '2026-11-01T08:00:00Z',
  },
  {
    id: 'comm-delhi-rwa',
    name: 'GreenPark Residents Welfare Association',
    type: 'apartment',
    city: 'New Delhi',
    description:
      'Demo apartment community coordinating carpools, zero-waste-burning patrols, and basement no-idling signage.',
    memberCount: 86,
    isDemo: true,
    createdAt: '2026-11-05T09:30:00Z',
  },
  {
    id: 'comm-delhi-family',
    name: 'Sharma Household Clean-Air Circle',
    type: 'family',
    city: 'New Delhi',
    description:
      'Demo family circle coordinating school commute timing, indoor damp cleaning, and grandparents’ outdoor walk windows.',
    memberCount: 4,
    isDemo: true,
    createdAt: '2026-11-10T07:00:00Z',
  },
];

const DEFAULT_ACTIONS: CommunityAction[] = [
  {
    id: 'act-1',
    communityId: 'comm-delhi-school',
    title: 'No-Idling School Gate Drop-off Zone',
    description:
      'Switch off vehicle engines while waiting at the school gate during 07:30–08:30 AM and 02:00–03:00 PM.',
    category: 'no_idling',
    participantsCount: 48,
    completedCount: 31,
    joinedByUser: false,
    completedByUser: false,
    status: 'active',
    isDemo: true,
    createdAt: '2026-11-12T08:00:00Z',
  },
  {
    id: 'act-2',
    communityId: 'comm-delhi-school',
    title: 'Indoor Physical Education & Assembly Protocol',
    description:
      'Shift strenuous outdoor sports to indoor halls when validated AQI or forecast PM2.5 indicates Poor or Severe conditions.',
    category: 'indoor_activity',
    participantsCount: 64,
    completedCount: 52,
    joinedByUser: true,
    completedByUser: false,
    status: 'active',
    isDemo: true,
    createdAt: '2026-11-14T08:00:00Z',
  },
  {
    id: 'act-3',
    communityId: 'comm-delhi-rwa',
    title: 'Morning Metro & Office Carpool Coordination',
    description:
      'Share rides along the Outer Ring Road corridor to reduce peak-hour tailpipe emissions.',
    category: 'carpool',
    participantsCount: 29,
    completedCount: 19,
    joinedByUser: false,
    completedByUser: false,
    status: 'active',
    isDemo: true,
    createdAt: '2026-11-15T09:00:00Z',
  },
  {
    id: 'act-4',
    communityId: 'comm-delhi-rwa',
    title: 'Zero Leaf & Household Waste Burning Pledge',
    description:
      'Compost dry garden leaves instead of burning them in colony lanes during winter evenings.',
    category: 'waste_prevention',
    participantsCount: 54,
    completedCount: 47,
    joinedByUser: false,
    completedByUser: false,
    status: 'active',
    isDemo: true,
    createdAt: '2026-11-16T10:00:00Z',
  },
  {
    id: 'act-5',
    communityId: 'comm-delhi-family',
    title: 'Share Official Air-Quality Updates Before Morning Walk',
    description:
      'Check validated station or Open-Meteo conditions before grandparents and children head outside.',
    category: 'awareness',
    participantsCount: 4,
    completedCount: 3,
    joinedByUser: true,
    completedByUser: true,
    status: 'active',
    isDemo: true,
    createdAt: '2026-11-18T06:30:00Z',
  },
];

interface ClientStore {
  household: HouseholdPreferences;
  indoorChecklist: IndoorChecklistItem[];
  communities: Community[];
  actions: CommunityAction[];
}

function readClientStore(): ClientStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ClientStore;
  } catch {
    // ignore storage errors
  }
  const initial: ClientStore = {
    household: { ...DEFAULT_PREFS },
    indoorChecklist: DEFAULT_CHECKLIST.map((i) => ({ ...i })),
    communities: DEFAULT_COMMUNITIES.map((c) => ({ ...c })),
    actions: DEFAULT_ACTIONS.map((a) => ({ ...a })),
  };
  writeClientStore(initial);
  return initial;
}

function writeClientStore(store: ClientStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage errors
  }
}

export function clientGetHousehold(): HouseholdPreferences {
  return readClientStore().household;
}

export function clientSaveHousehold(
  prefs: Omit<HouseholdPreferences, 'id' | 'updatedAt'>
): HouseholdPreferences {
  const store = readClientStore();
  const updated: HouseholdPreferences = {
    ...prefs,
    id: 'default-household',
    updatedAt: new Date().toISOString(),
  };
  store.household = updated;
  writeClientStore(store);
  return updated;
}

export function clientResetHousehold(): HouseholdPreferences {
  const store = readClientStore();
  store.household = { ...DEFAULT_PREFS, updatedAt: new Date().toISOString() };
  writeClientStore(store);
  return store.household;
}

export function clientGetChecklist(): IndoorChecklistItem[] {
  return readClientStore().indoorChecklist;
}

export function clientToggleChecklist(id: string, completed: boolean): IndoorChecklistItem[] {
  const store = readClientStore();
  store.indoorChecklist = store.indoorChecklist.map((item) =>
    item.id === id ? { ...item, completed } : item
  );
  writeClientStore(store);
  return store.indoorChecklist;
}

export function clientGetCommunityDashboard(): CommunityDashboardResponse {
  const store = readClientStore();
  const sumByType = (type: Community['type'], field: 'participantsCount' | 'completedCount') => {
    const ids = new Set(store.communities.filter((c) => c.type === type).map((c) => c.id));
    return store.actions.filter((a) => ids.has(a.communityId)).reduce((s, a) => s + a[field], 0);
  };
  const totalParticipants = store.actions.reduce((s, a) => s + a.participantsCount, 0);
  const totalCompleted = store.actions.reduce((s, a) => s + a.completedCount, 0);

  return {
    communities: store.communities,
    actions: store.actions,
    participationTrends: [
      { label: 'Schools', participants: sumByType('school', 'participantsCount'), completed: sumByType('school', 'completedCount') },
      { label: 'Apartments', participants: sumByType('apartment', 'participantsCount'), completed: sumByType('apartment', 'completedCount') },
      { label: 'Families', participants: sumByType('family', 'participantsCount'), completed: sumByType('family', 'completedCount') },
      { label: 'Total', participants: totalParticipants, completed: totalCompleted },
    ],
    isDemo: store.communities.every((c) => c.isDemo),
    persistenceMode: 'demo_fixture',
  };
}

export function clientCreateCommunityAction(
  payload: Pick<CommunityAction, 'communityId' | 'title' | 'description' | 'category'>,
  role: CommunityRole
): CommunityAction {
  if (role !== 'admin' && role !== 'school_coordinator') {
    throw new Error(
      'Authorization required: only a Community Administrator or School Coordinator can launch community actions.'
    );
  }
  const store = readClientStore();
  const action: CommunityAction = {
    id: `act-${Date.now()}`,
    ...payload,
    participantsCount: 1,
    completedCount: 0,
    joinedByUser: true,
    completedByUser: false,
    status: 'active',
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
  store.actions.unshift(action);
  writeClientStore(store);
  return action;
}

export function clientUpdateCommunityAction(
  id: string,
  operation: 'join' | 'leave' | 'complete' | 'uncomplete' | 'close',
  role: CommunityRole
): CommunityAction {
  if (operation === 'close' && role !== 'admin' && role !== 'school_coordinator') {
    throw new Error('Authorization required: only administrators or school coordinators can close a campaign.');
  }
  const store = readClientStore();
  const idx = store.actions.findIndex((a) => a.id === id);
  if (idx === -1) throw new Error('Community action not found.');
  const current = { ...store.actions[idx] };
  if (operation === 'join' && !current.joinedByUser) {
    current.joinedByUser = true;
    current.participantsCount += 1;
  } else if (operation === 'leave' && current.joinedByUser) {
    current.joinedByUser = false;
    current.participantsCount = Math.max(0, current.participantsCount - 1);
    if (current.completedByUser) {
      current.completedByUser = false;
      current.completedCount = Math.max(0, current.completedCount - 1);
    }
  } else if (operation === 'complete' && !current.completedByUser) {
    if (!current.joinedByUser) {
      current.joinedByUser = true;
      current.participantsCount += 1;
    }
    current.completedByUser = true;
    current.completedCount += 1;
  } else if (operation === 'uncomplete' && current.completedByUser) {
    current.completedByUser = false;
    current.completedCount = Math.max(0, current.completedCount - 1);
  } else if (operation === 'close') {
    current.status = 'completed';
  }
  store.actions[idx] = current;
  writeClientStore(store);
  return current;
}

export function clientCalculateCpcbAqi(
  measurements: Array<{
    pollutant: PollutantId;
    concentration: number;
    unit: 'µg/m³' | 'mg/m³';
    averagingPeriodHours: number;
    validHours: number;
    isModelForecast?: boolean;
  }>
): CpcbAqiResult {
  const ranges: Record<PollutantId, Array<[number, number, number, number, CpcbAqiCategory]>> = {
    PM2_5: [[0,30,0,50,'Good'],[30,60,51,100,'Satisfactory'],[60,90,101,200,'Moderately Polluted'],[90,120,201,300,'Poor'],[120,250,301,400,'Very Poor'],[250,380,401,500,'Severe']],
    PM10: [[0,50,0,50,'Good'],[50,100,51,100,'Satisfactory'],[100,250,101,200,'Moderately Polluted'],[250,350,201,300,'Poor'],[350,430,301,400,'Very Poor'],[430,510,401,500,'Severe']],
    NO2: [[0,40,0,50,'Good'],[40,80,51,100,'Satisfactory'],[80,180,101,200,'Moderately Polluted'],[180,280,201,300,'Poor'],[280,400,301,400,'Very Poor'],[400,520,401,500,'Severe']],
    O3: [[0,50,0,50,'Good'],[50,100,51,100,'Satisfactory'],[100,168,101,200,'Moderately Polluted'],[168,208,201,300,'Poor'],[208,748,301,400,'Very Poor'],[748,900,401,500,'Severe']],
    CO: [[0,1,0,50,'Good'],[1,2,51,100,'Satisfactory'],[2,10,101,200,'Moderately Polluted'],[10,17,201,300,'Poor'],[17,34,301,400,'Very Poor'],[34,50,401,500,'Severe']],
    SO2: [[0,40,0,50,'Good'],[40,80,51,100,'Satisfactory'],[80,380,101,200,'Moderately Polluted'],[380,800,201,300,'Poor'],[800,1600,301,400,'Very Poor'],[1600,2400,401,500,'Severe']],
    NH3: [[0,200,0,50,'Good'],[200,400,51,100,'Satisfactory'],[400,800,101,200,'Moderately Polluted'],[800,1200,201,300,'Poor'],[1200,1800,301,400,'Very Poor'],[1800,2400,401,500,'Severe']],
    PB: [[0,0.5,0,50,'Good'],[0.5,1,51,100,'Satisfactory'],[1,2,101,200,'Moderately Polluted'],[2,3,201,300,'Poor'],[3,3.5,301,400,'Very Poor'],[3.5,5,401,500,'Severe']],
  };

  const validationErrors: string[] = [];
  const subIndices: CpcbSubIndexResult[] = measurements.map((m) => {
    const reqHours = m.pollutant === 'CO' || m.pollutant === 'O3' ? 8 : 24;
    if (m.isModelForecast) {
      validationErrors.push('Model forecast values cannot be used for official CPCB AQI.');
      return { ...m, minHoursRequired: 16, metHoursRequirement: false, subIndex: null, category: null };
    }
    if (m.validHours < 16 || m.averagingPeriodHours !== reqHours || m.concentration < 0) {
      validationErrors.push(`Validation failed for ${m.pollutant} (min 16h and ${reqHours}h averaging required).`);
      return { ...m, minHoursRequired: 16, metHoursRequirement: false, subIndex: null, category: null };
    }
    const bps = ranges[m.pollutant];
    let subIndex = 500;
    let category: CpcbAqiCategory = 'Severe';
    for (const [bpL, bpH, iL, iH, cat] of bps) {
      if (m.concentration <= bpH) {
        subIndex = Math.round(((iH - iL) / (bpH - bpL)) * (m.concentration - bpL) + iL);
        category = cat;
        break;
      }
    }
    return { ...m, minHoursRequired: 16, metHoursRequirement: true, subIndex, category };
  });

  const valid = subIndices.filter((s) => s.subIndex !== null);
  const hasPm = valid.some((s) => s.pollutant === 'PM2_5' || s.pollutant === 'PM10');
  if (valid.length < 3 || !hasPm) {
    return {
      status: 'insufficient_data',
      aqi: null,
      category: null,
      dominantPollutant: null,
      message: 'Insufficient validated data to calculate the official Indian AQI.',
      subIndices,
      validationErrors,
      calculatedAt: new Date().toISOString(),
      methodology: 'CPCB National Air Quality Index (NAQI)',
    };
  }
  const top = valid.reduce((a, b) => ((b.subIndex ?? 0) > (a.subIndex ?? 0) ? b : a));
  return {
    status: 'valid',
    aqi: top.subIndex,
    category: top.category,
    dominantPollutant: top.pollutant,
    message: `Official Indian CPCB AQI is ${top.subIndex} (${top.category}), driven by ${top.pollutant}.`,
    subIndices,
    validationErrors,
    calculatedAt: new Date().toISOString(),
    methodology: 'CPCB National Air Quality Index (NAQI)',
  };
}

export function clientGetDemoAirQuality(): {
  forecast: ModelForecastData;
  observations: StationObservationData;
  isDemo: boolean;
} {
  const baseDate = new Date('2026-11-30T00:00:00+05:30').getTime();
  const hourly = Array.from({ length: 48 }, (_, i) => {
    const ts = new Date(baseDate + i * 3600 * 1000).toISOString();
    const h = i % 24;
    const f = h >= 6 && h <= 10 ? 1.25 : h >= 19 || h <= 2 ? 1.3 : 0.85;
    return {
      timestamp: ts,
      pm2_5: Math.round(115 * f),
      pm10: Math.round(215 * f),
      no2: Math.round(58 * f),
      so2: Math.round(16 * f),
      o3: h >= 12 && h <= 16 ? 68 : 32,
      co: Math.round(1500 * f),
      isForecast: i >= 6,
    };
  });
  const forecast: ModelForecastData = {
    provider: 'AirCircle Demo Fixture (Offline Model Illustrative Data)',
    modelName: 'Illustrative CAMS Global Pattern (Demo Mode)',
    spatialResolutionNote: '45 km grid resolution illustration — not live Open-Meteo data.',
    temporalResolutionNote: 'Hourly illustrative series for offline demonstration.',
    timezone: 'Asia/Kolkata',
    retrievedAt: new Date().toISOString(),
    location: DEMO_DELHI_LOCATION,
    current: {
      timestamp: hourly[6].timestamp,
      pm2_5: hourly[6].pm2_5,
      pm10: hourly[6].pm10,
      no2: hourly[6].no2,
      so2: hourly[6].so2,
      o3: hourly[6].o3,
      co: hourly[6].co,
    },
    hourly,
    limitations: ['DEMO DATA: Illustrative values shown for offline/demo walkthrough.'],
    isDemo: true,
  };
  const aqi = clientCalculateCpcbAqi([
    { pollutant: 'PM2_5', concentration: 148, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 22 },
    { pollutant: 'PM10', concentration: 268, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 22 },
    { pollutant: 'NO2', concentration: 74, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 21 },
  ]);
  const observations: StationObservationData = {
    available: true,
    statusMessage: 'DEMO FIXTURE: Illustrative Delhi winter station observation scenario.',
    provider: 'AirCircle Demo Fixture (CPCB Methodology)',
    stationName: 'R.K. Puram Sector-2 (Illustrative Demo Station)',
    stationLocation: 'New Delhi, India',
    observedAt: '2026-11-30T06:00:00+05:30',
    timezone: 'Asia/Kolkata',
    pollutants: {},
    aqi,
    isDemo: true,
  };
  return { forecast, observations, isDemo: true };
}

export function clientGenerateDailyPlan(
  prefs: HouseholdPreferences,
  forecast: ModelForecastData | null,
  observations: StationObservationData | null
): DailyPlanResponse {
  const pm25 = forecast?.current.pm2_5 ?? null;
  const aqi = observations?.available ? observations.aqi.aqi : null;
  const elevated = (aqi !== null && aqi > 200) || (pm25 !== null && pm25 > 90);
  const basis =
    aqi !== null
      ? `Official CPCB AQI ${aqi} (${observations?.aqi.category})`
      : pm25 !== null
        ? `Open-Meteo model PM2.5 of ${pm25.toFixed(1)} µg/m³`
        : 'Conservative safety guidance';

  const recommendations: Recommendation[] = [
    {
      id: 'rec-morning-exercise',
      period: 'morning',
      title: elevated ? 'Reschedule morning outdoor exercise' : 'Review morning air conditions before outdoor routine',
      recommendedAction: elevated
        ? `Move your morning workout in ${prefs.city} indoors after waking at ${prefs.wakeTime}.`
        : `Check ${prefs.city}'s hourly trend around ${prefs.wakeTime} before heading outdoors.`,
      reason: `Based on ${basis}. Morning hours often trap pollutants near ground level.`,
      priority: elevated ? 'high' : 'low',
      audience: 'Entire household',
      dataBasis: basis,
      supportingSource: 'Open-Meteo / CPCB & NCDC Advisory',
      validityPeriod: `${prefs.wakeTime} – 11:00 local time`,
      generatedBy: 'deterministic',
    },
    {
      id: 'rec-indoor-ventilation',
      period: 'indoor',
      title: elevated ? 'Keep windows closed during peak hours' : 'Time indoor ventilation carefully',
      recommendedAction:
        'Avoid burning incense or mosquito coils indoors, run kitchen exhaust while cooking, and use damp mopping instead of dry sweeping.',
      reason: 'Reducing indoor smoke and dust resuspension lowers total household particulate exposure.',
      priority: elevated ? 'high' : 'medium',
      audience: 'Household indoors',
      dataBasis: basis,
      supportingSource: 'NCDC Public Health Guidance',
      validityPeriod: 'All day',
      generatedBy: 'deterministic',
    },
    {
      id: 'rec-school-coordination',
      period: 'school',
      title: elevated ? 'Coordinate indoor school activity alternatives' : 'Maintain no-idling school drop-off',
      recommendedAction: elevated
        ? `Share ${prefs.city}'s air-quality update with school coordinators before ${prefs.schoolOrWorkStart} and request indoor PT.`
        : `Switch off vehicle engines during pickup/drop-off around ${prefs.schoolOrWorkEnd}.`,
      reason: 'Children breathe faster per body weight and benefit from coordinated school-home precautions.',
      priority: elevated ? 'high' : 'medium',
      audience: 'Parents & school administrators',
      dataBasis: basis,
      supportingSource: 'School Clean-Air Protocol',
      validityPeriod: `${prefs.schoolOrWorkStart} – ${prefs.schoolOrWorkEnd}`,
      generatedBy: 'deterministic',
    },
    {
      id: 'rec-evening-forecast',
      period: 'evening',
      title: 'Review evening conditions and next-day forecast',
      recommendedAction: `Check ${prefs.city}'s updated readings after ${prefs.schoolOrWorkEnd} before evening outdoor activities.`,
      reason: 'Evening cooling often reduces atmospheric mixing height after sunset.',
      priority: elevated ? 'high' : 'low',
      audience: 'Entire household',
      dataBasis: basis,
      supportingSource: 'Open-Meteo Air Quality API',
      validityPeriod: `${prefs.schoolOrWorkEnd} – 22:00 local time`,
      generatedBy: 'deterministic',
    },
  ];

  return {
    recommendations,
    summary: `Daily routine for ${prefs.city} (${prefs.householdType} household, wake ${prefs.wakeTime}) tailored to ${basis}.`,
    usedFallback: true,
    aiStatusMessage: 'Generated by AirCircle deterministic safety policy engine.',
    disclaimer:
      'AirCircle provides environmental awareness and practical routine guidance—not medical advice or clinical diagnosis.',
    generatedAt: new Date().toISOString(),
    dataBasisSummary: basis,
  };
}

export function clientExplainAi(payload: {
  question: string;
  locationName: string;
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
}): AiExplainResponse {
  const pm25 = payload.forecast?.current.pm2_5;
  const pm10 = payload.forecast?.current.pm10;
  const no2 = payload.forecast?.current.no2;
  const o3 = payload.forecast?.current.o3;
  const q = payload.question.toLowerCase();
  const snapshot = payload.forecast
    ? `Current model-estimated readings for ${payload.locationName}: PM2.5 ${
        pm25 != null ? `${pm25.toFixed(1)} µg/m³` : 'unavailable'
      }, PM10 ${pm10 != null ? `${pm10.toFixed(1)} µg/m³` : 'unavailable'}, NO₂ ${
        no2 != null ? `${no2.toFixed(1)} µg/m³` : 'unavailable'
      }, O₃ ${o3 != null ? `${o3.toFixed(1)} µg/m³` : 'unavailable'}.`
    : `No live model readings loaded for ${payload.locationName}.`;

  let answer = `Here is the environmental guidance for ${payload.locationName}:\n\n${snapshot}`;
  if (q.includes('pm2.5') || q.includes('pm 2.5')) {
    answer = `PM2.5 refers to fine inhalable particles ≤2.5 micrometers in diameter that remain suspended longer and penetrate deep into the respiratory tract.\n\n${snapshot}`;
  } else if (q.includes('indoor')) {
    answer = `To improve indoor air in ${payload.locationName}, eliminate avoidable indoor smoke (incense, dhoop, mosquito coils), run kitchen exhaust fans while cooking, and use damp mopping instead of dry sweeping.\n\n${snapshot}`;
  } else if (q.includes('school')) {
    answer = `Schools in ${payload.locationName} should communicate verified local readings calmly, arrange indoor alternatives for PT/assembly when pollution is elevated, and enforce no-idling drop-off zones.\n\n${snapshot}`;
  }

  return {
    answer,
    keyPoints: [
      snapshot,
      'Official CPCB AQI requires validated station measurements (≥3 pollutants including PM2.5/PM10 and ≥16h of data).',
      'Open-Meteo CAMS forecasts have ~45 km spatial resolution and are shown separately from ground stations.',
    ],
    uncertaintyNote:
      'Model-based estimates smooth out street-level traffic and localized burning hotspots.',
    sources: ['Open-Meteo Air Quality API', 'CPCB NAQI Methodology', 'NCDC Public Health Guidance'],
    medicalDisclaimer:
      'AirCircle provides environmental information only, not medical advice or diagnosis.',
    usedFallback: true,
    generatedAt: new Date().toISOString(),
  };
}
