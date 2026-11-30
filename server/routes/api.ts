import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import type { CommunityRole, LocationResult } from '../../shared/types.js';
import {
  getDemoDelhiForecast,
} from '../data/demoFixtures.js';
import {
  createCommunity,
  createCommunityAction,
  getCommunityDashboard,
  getHouseholdPreferences,
  getIndoorChecklist,
  resetHouseholdPreferences,
  saveHouseholdPreferences,
  toggleIndoorChecklistItem,
  updateCommunityActionMembership,
} from '../data/store.js';
import { generateDeterministicDailyPlan } from '../engine/recommendationPolicy.js';
import { DefaultCpcbProvider, getDemoDelhiStationObservation } from '../providers/cpcbProvider.js';
import { fetchOpenMeteoAirQuality, searchLocations } from '../providers/openMeteo.js';
import { calculateCpcbAqi } from '../services/cpcbAqi.js';
import { enhanceDailyPlanWithGemini, explainWithGemini } from '../services/geminiService.js';

export const apiRouter = Router();
const cpcbProvider = new DefaultCpcbProvider();

function parseLocationFromQuery(req: Request): LocationResult | null {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return null;
  }
  return {
    id: String(req.query.id ?? `${lat}_${lon}`),
    name: String(req.query.name ?? 'Selected Location'),
    admin1: req.query.admin1 ? String(req.query.admin1) : undefined,
    country: String(req.query.country ?? 'India'),
    countryCode: String(req.query.countryCode ?? 'IN'),
    latitude: lat,
    longitude: lon,
    timezone: String(req.query.timezone ?? 'auto'),
  };
}

function getRoleFromHeader(req: Request): CommunityRole {
  const raw = String(req.headers['x-aircircle-role'] ?? 'member').toLowerCase();
  if (raw === 'admin' || raw === 'school_coordinator') {
    return raw;
  }
  return 'member';
}

// Health check
apiRouter.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'aircircle-api',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    cpcbConfigured: Boolean(process.env.CPCB_API_URL?.trim()),
    timestamp: new Date().toISOString(),
  });
});

// GET /api/locations/search?q=Delhi
apiRouter.get('/locations/search', async (req: Request, res: Response) => {
  const q = String(req.query.q ?? '').trim();
  if (q.length < 2) {
    res.status(400).json({ error: 'Query parameter "q" must be at least 2 characters.' });
    return;
  }
  try {
    const results = await searchLocations(q);
    res.json({ results });
  } catch (err) {
    res.status(502).json({
      error: 'Unable to reach geocoding service right now. You can use Demo Mode for New Delhi.',
      details: err instanceof Error ? err.message : 'Unknown error',
    });
  }
});

// GET /api/air-quality?lat=...&lon=...&demo=true|false
apiRouter.get('/air-quality', async (req: Request, res: Response) => {
  const isDemo = req.query.demo === 'true';
  if (isDemo) {
    const forecast = getDemoDelhiForecast();
    const observations = getDemoDelhiStationObservation();
    res.json({ forecast, observations, isDemo: true });
    return;
  }

  const location = parseLocationFromQuery(req);
  if (!location) {
    res.status(400).json({ error: 'Valid lat and lon query parameters are required.' });
    return;
  }

  const [forecastResult, obsResult] = await Promise.allSettled([
    fetchOpenMeteoAirQuality(location),
    cpcbProvider.fetchObservations(location),
  ]);

  const forecast = forecastResult.status === 'fulfilled' ? forecastResult.value : null;
  const observations =
    obsResult.status === 'fulfilled'
      ? obsResult.value
      : await cpcbProvider.fetchObservations(location);

  if (!forecast) {
    res.status(502).json({
      error: 'Unable to fetch Open-Meteo air-quality forecast.',
      forecast: null,
      observations,
      isDemo: false,
    });
    return;
  }

  res.json({ forecast, observations, isDemo: false });
});

// GET /api/air-quality/forecast
apiRouter.get('/air-quality/forecast', async (req: Request, res: Response) => {
  if (req.query.demo === 'true') {
    res.json(getDemoDelhiForecast());
    return;
  }
  const location = parseLocationFromQuery(req);
  if (!location) {
    res.status(400).json({ error: 'Valid lat and lon query parameters are required.' });
    return;
  }
  try {
    const forecast = await fetchOpenMeteoAirQuality(location);
    res.json(forecast);
  } catch {
    res.status(502).json({ error: 'Unable to fetch Open-Meteo air-quality forecast.' });
  }
});

// GET /api/air-quality/observations
apiRouter.get('/air-quality/observations', async (req: Request, res: Response) => {
  if (req.query.demo === 'true') {
    res.json(getDemoDelhiStationObservation());
    return;
  }
  const location = parseLocationFromQuery(req);
  if (!location) {
    res.status(400).json({ error: 'Valid lat and lon query parameters are required.' });
    return;
  }
  const observations = await cpcbProvider.fetchObservations(location);
  res.json(observations);
});

// POST /api/aqi/calculate
const AqiCalcSchema = z.object({
  measurements: z.array(
    z.object({
      pollutant: z.enum(['PM2_5', 'PM10', 'NO2', 'SO2', 'CO', 'O3', 'NH3', 'PB']),
      concentration: z.number(),
      unit: z.enum(['µg/m³', 'mg/m³']),
      averagingPeriodHours: z.number(),
      validHours: z.number(),
      isModelForecast: z.boolean().optional(),
    })
  ),
});

apiRouter.post('/aqi/calculate', (req: Request, res: Response) => {
  const parsed = AqiCalcSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid AQI calculation payload', issues: parsed.error.issues });
    return;
  }
  const result = calculateCpcbAqi(parsed.data.measurements);
  res.json(result);
});

// Household Preferences
const HouseholdPrefsSchema = z.object({
  city: z.string().min(1).max(120),
  location: z
    .object({
      id: z.string(),
      name: z.string(),
      admin1: z.string().optional(),
      country: z.string(),
      countryCode: z.string(),
      latitude: z.number(),
      longitude: z.number(),
      timezone: z.string(),
    })
    .optional(),
  householdType: z.enum(['family', 'couple', 'individual', 'multi_generational']),
  wakeTime: z.string().regex(/^\d{2}:\d{2}$/),
  schoolOrWorkStart: z.string().regex(/^\d{2}:\d{2}$/),
  schoolOrWorkEnd: z.string().regex(/^\d{2}:\d{2}$/),
  commuteMode: z.enum(['public_transit', 'two_wheeler', 'car', 'walk_cycle', 'work_from_home']),
  commuteTime: z.string().regex(/^\d{2}:\d{2}$/),
  exercisePreference: z.enum(['morning_outdoor', 'evening_outdoor', 'indoor_flexible', 'none']),
  considerations: z.object({
    schoolChildren: z.boolean(),
    olderAdults: z.boolean(),
    outdoorWorkers: z.boolean(),
  }),
});

apiRouter.get('/household/preferences', (_req: Request, res: Response) => {
  res.json(getHouseholdPreferences());
});

apiRouter.put('/household/preferences', (req: Request, res: Response) => {
  const parsed = HouseholdPrefsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid household preferences', issues: parsed.error.issues });
    return;
  }
  const saved = saveHouseholdPreferences(parsed.data);
  res.json(saved);
});

apiRouter.delete('/household/preferences', (_req: Request, res: Response) => {
  const reset = resetHouseholdPreferences();
  res.json(reset);
});

// Indoor checklist
apiRouter.get('/indoor/checklist', (_req: Request, res: Response) => {
  res.json({ items: getIndoorChecklist() });
});

apiRouter.patch('/indoor/checklist/:id', (req: Request, res: Response) => {
  const completed = Boolean(req.body?.completed);
  const items = toggleIndoorChecklistItem(String(req.params.id), completed);
  res.json({ items });
});

// POST /api/ai/plan
const AiPlanSchema = z.object({
  preferences: HouseholdPrefsSchema.optional(),
  forecast: z.any().nullable().optional(),
  observations: z.any().nullable().optional(),
});

apiRouter.post('/ai/plan', async (req: Request, res: Response) => {
  const parsed = AiPlanSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid plan request', issues: parsed.error.issues });
    return;
  }
  const prefs = parsed.data.preferences
    ? { ...getHouseholdPreferences(), ...parsed.data.preferences }
    : getHouseholdPreferences();
  const forecast = parsed.data.forecast ?? null;
  const observations = parsed.data.observations ?? null;

  const deterministic = generateDeterministicDailyPlan(prefs, forecast, observations);
  const enhanced = await enhanceDailyPlanWithGemini(deterministic, prefs, forecast, observations);
  res.json(enhanced);
});

// POST /api/ai/explain
const AiExplainRequestSchema = z.object({
  question: z.string().min(3).max(500),
  locationName: z.string().min(1).max(120),
  forecast: z.any().nullable().optional(),
  observations: z.any().nullable().optional(),
});

apiRouter.post('/ai/explain', async (req: Request, res: Response) => {
  const parsed = AiExplainRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid question (3–500 characters).' });
    return;
  }
  const response = await explainWithGemini({
    question: parsed.data.question,
    locationName: parsed.data.locationName,
    forecast: parsed.data.forecast ?? null,
    observations: parsed.data.observations ?? null,
  });
  res.json(response);
});

// Community endpoints
apiRouter.get('/community', (_req: Request, res: Response) => {
  res.json(getCommunityDashboard());
});

const CreateCommunitySchema = z.object({
  name: z.string().min(3).max(120),
  type: z.enum(['family', 'school', 'apartment']),
  city: z.string().min(2).max(100),
  description: z.string().min(5).max(400),
});

apiRouter.post('/community', (req: Request, res: Response) => {
  const parsed = CreateCommunitySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid community payload', issues: parsed.error.issues });
    return;
  }
  const role = getRoleFromHeader(req);
  const result = createCommunity(parsed.data, role);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.status(201).json(result.community);
});

const CreateActionSchema = z.object({
  communityId: z.string().min(1),
  title: z.string().min(3).max(140),
  description: z.string().min(5).max(500),
  category: z.enum(['no_idling', 'carpool', 'waste_prevention', 'indoor_activity', 'awareness']),
});

apiRouter.post('/community/actions', (req: Request, res: Response) => {
  const parsed = CreateActionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid community action payload', issues: parsed.error.issues });
    return;
  }
  const role = getRoleFromHeader(req);
  const result = createCommunityAction(parsed.data, role);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.status(201).json(result.action);
});

const PatchActionSchema = z.object({
  operation: z.enum(['join', 'leave', 'complete', 'uncomplete', 'close']),
});

apiRouter.patch('/community/actions/:id', (req: Request, res: Response) => {
  const parsed = PatchActionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid operation. Expected join, leave, complete, uncomplete, or close.' });
    return;
  }
  const role = getRoleFromHeader(req);
  const result = updateCommunityActionMembership(String(req.params.id), parsed.data.operation, role);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json(result.action);
});
