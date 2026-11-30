import type {
  Community,
  CommunityAction,
  HouseholdPreferences,
  IndoorChecklistItem,
  LocationResult,
  ModelForecastData,
} from '../../shared/types.js';

export const DEMO_DELHI_LOCATION: LocationResult = {
  id: '1273294',
  name: 'New Delhi',
  admin1: 'Delhi',
  country: 'India',
  countryCode: 'IN',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

export function getDemoDelhiForecast(): ModelForecastData {
  const baseDate = new Date('2026-11-30T00:00:00+05:30').getTime();
  const hourly = Array.from({ length: 48 }, (_, i) => {
    const ts = new Date(baseDate + i * 3600 * 1000).toISOString();
    const hourOfDay = i % 24;
    // Realistic diurnal pattern for illustrative demo only (morning & evening peaks)
    const factor = hourOfDay >= 6 && hourOfDay <= 10 ? 1.25 : hourOfDay >= 19 || hourOfDay <= 2 ? 1.3 : 0.85;
    return {
      timestamp: ts,
      pm2_5: Math.round(115 * factor),
      pm10: Math.round(215 * factor),
      no2: Math.round(58 * factor),
      so2: Math.round(16 * factor),
      o3: hourOfDay >= 12 && hourOfDay <= 16 ? 68 : 32,
      co: Math.round(1500 * factor),
      isForecast: i >= 6,
    };
  });

  return {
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
    limitations: [
      'DEMO DATA: Illustrative values shown because Demo Mode is active or external network is unavailable.',
      'Not a live CPCB station measurement or live Open-Meteo forecast.',
    ],
    isDemo: true,
  };
}

export const DEFAULT_HOUSEHOLD_PREFERENCES: HouseholdPreferences = {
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

export const DEFAULT_INDOOR_CHECKLIST: IndoorChecklistItem[] = [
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

export const DEMO_COMMUNITIES: Community[] = [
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

export const DEMO_COMMUNITY_ACTIONS: CommunityAction[] = [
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
