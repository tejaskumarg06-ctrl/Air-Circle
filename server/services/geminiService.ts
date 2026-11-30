import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import type {
  AiExplainRequest,
  AiExplainResponse,
  DailyPlanResponse,
  HouseholdPreferences,
  ModelForecastData,
  StationObservationData,
} from '../../shared/types.js';
import { assessAirState } from '../engine/recommendationPolicy.js';

export const GeminiPlanEnhancementSchema = z.object({
  summary: z.string().min(10).max(500),
  personalizedReasons: z
    .array(
      z.object({
        id: z.string(),
        reason: z.string().min(10).max(400),
      })
    )
    .max(12),
});

export const GeminiExplainSchema = z.object({
  answer: z.string().min(15).max(3000),
  keyPoints: z.array(z.string().min(5).max(400)).min(1).max(8),
  uncertaintyNote: z.string().min(10).max(500),
  sources: z.array(z.string().min(2).max(200)).min(1).max(6),
});

function getGeminiClient(): { client: GoogleGenAI; model: string } | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  return { client: new GoogleGenAI({ apiKey }), model };
}

function buildCompactDataContext(
  locationName: string,
  forecast: ModelForecastData | null,
  observations: StationObservationData | null
) {
  return {
    locationName,
    officialStationObservations: observations?.available
      ? {
          isDemo: observations.isDemo,
          stationName: observations.stationName,
          observedAt: observations.observedAt,
          aqiStatus: observations.aqi.status,
          aqi: observations.aqi.aqi,
          category: observations.aqi.category,
          dominantPollutant: observations.aqi.dominantPollutant,
        }
      : {
          available: false,
          message:
            observations?.statusMessage ??
            'Official monitoring-station observations are currently unavailable.',
        },
    modelForecast: forecast
      ? {
          isDemo: forecast.isDemo,
          provider: forecast.provider,
          modelName: forecast.modelName,
          spatialResolutionNote: forecast.spatialResolutionNote,
          currentTimestamp: forecast.current.timestamp,
          pm2_5: forecast.current.pm2_5,
          pm10: forecast.current.pm10,
          no2: forecast.current.no2,
          o3: forecast.current.o3,
        }
      : null,
  };
}

export async function enhanceDailyPlanWithGemini(
  deterministicPlan: DailyPlanResponse,
  preferences: HouseholdPreferences,
  forecast: ModelForecastData | null,
  observations: StationObservationData | null
): Promise<DailyPlanResponse> {
  const gemini = getGeminiClient();
  if (!gemini) {
    return {
      ...deterministicPlan,
      usedFallback: true,
      aiStatusMessage:
        'Using deterministic safety policy engine (GEMINI_API_KEY not configured on server).',
    };
  }

  const context = {
    data: buildCompactDataContext(preferences.city, forecast, observations),
    schedule: {
      householdType: preferences.householdType,
      wakeTime: preferences.wakeTime,
      schoolOrWorkStart: preferences.schoolOrWorkStart,
      schoolOrWorkEnd: preferences.schoolOrWorkEnd,
      commuteMode: preferences.commuteMode,
      exercisePreference: preferences.exercisePreference,
      considerations: preferences.considerations,
    },
    recommendations: deterministicPlan.recommendations.map((r) => ({
      id: r.id,
      period: r.period,
      title: r.title,
      recommendedAction: r.recommendedAction,
      priority: r.priority,
    })),
  };

  const prompt = `You are AirCircle AI, an environmental intelligence explainer.
Refine the summary and per-item explanations for this household daily plan using ONLY the supplied environmental data and schedule.
Rules:
- Do NOT invent any pollutant concentrations, AQI numbers, or medical diagnoses.
- Clearly distinguish between official CPCB station observations and Open-Meteo model forecasts.
- Never claim any action eliminates pollution exposure or prevents disease.
- Return valid JSON matching: { "summary": string, "personalizedReasons": [{ "id": string, "reason": string }] }.

Input:
${JSON.stringify(context)}`;

  try {
    const response = await gemini.client.models.generateContent({
      model: gemini.model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const text = response.text?.trim();
    if (!text) throw new Error('Empty Gemini response');

    const parsed = GeminiPlanEnhancementSchema.parse(JSON.parse(text));
    const reasonMap = new Map(parsed.personalizedReasons.map((item) => [item.id, item.reason]));

    return {
      ...deterministicPlan,
      summary: parsed.summary,
      recommendations: deterministicPlan.recommendations.map((rec) => ({
        ...rec,
        reason: reasonMap.get(rec.id) ?? rec.reason,
        generatedBy: reasonMap.has(rec.id) ? 'gemini-assisted' : rec.generatedBy,
      })),
      usedFallback: false,
      aiStatusMessage: `Explanations personalized via ${gemini.model} with deterministic safety guardrails.`,
    };
  } catch {
    return {
      ...deterministicPlan,
      usedFallback: true,
      aiStatusMessage:
        'Gemini service unavailable or returned invalid schema; deterministic safety recommendations shown.',
    };
  }
}

export function buildDeterministicExplainFallback(req: AiExplainRequest): AiExplainResponse {
  const state = assessAirState(req.forecast, req.observations);
  const q = req.question.toLowerCase();
  const sources: string[] = [];
  if (req.observations?.available) sources.push(req.observations.provider);
  if (req.forecast) sources.push(`${req.forecast.provider} (${req.forecast.modelName})`);
  sources.push('CPCB National Air Quality Index Methodology', 'NCDC Public Health Guidance');

  const pm25 = req.forecast?.current.pm2_5;
  const pm10 = req.forecast?.current.pm10;
  const no2 = req.forecast?.current.no2;
  const o3 = req.forecast?.current.o3;

  const liveSnapshot = req.forecast
    ? `Current model-estimated readings for ${req.locationName}: PM2.5 ${
        pm25 != null ? `${pm25.toFixed(1)} µg/m³` : 'unavailable'
      }, PM10 ${pm10 != null ? `${pm10.toFixed(1)} µg/m³` : 'unavailable'}, NO₂ ${
        no2 != null ? `${no2.toFixed(1)} µg/m³` : 'unavailable'
      }, and O₃ ${o3 != null ? `${o3.toFixed(1)} µg/m³` : 'unavailable'}.`
    : `No live model forecast readings are currently loaded for ${req.locationName}.`;

  let answer = '';
  const keyPoints: string[] = [];

  if (q.includes('pm2.5') || q.includes('pm 2.5') || q.includes('pm10') || q.includes('particulate')) {
    answer =
      `PM2.5 and PM10 are airborne particulate matter classified by diameter. PM2.5 particles (≤2.5 micrometers—about 30× smaller than a human hair) stay suspended longer and can reach deep into the lungs, while PM10 (≤10 micrometers) includes coarser road and construction dust.\n\n` +
      `For ${req.locationName}, ${liveSnapshot} Common urban sources include vehicle exhaust, biomass or leaf burning, construction dust, and secondary winter haze.`;
    keyPoints.push(
      pm25 != null
        ? `Model-estimated PM2.5 in ${req.locationName} is ${pm25.toFixed(1)} µg/m³ (CPCB 24h 'Good' threshold is ≤30 µg/m³; 'Satisfactory' is ≤60 µg/m³).`
        : `No live PM2.5 reading is currently available for ${req.locationName}.`,
      'Official CPCB PM2.5 and PM10 sub-indices require validated 24-hour station averages with at least 16 hours of data.',
      'Practical steps: avoid indoor smoke (incense, coils), use damp mopping, and shift strenuous exercise indoors when levels are elevated.'
    );
  } else if (q.includes('exercise') || q.includes('walk') || q.includes('run') || q.includes('jog') || q.includes('sport') || q.includes('outdoor')) {
    answer =
      `During vigorous outdoor exercise, your breathing rate and depth increase significantly, drawing more airborne particulates and gases into your airways.\n\n` +
      `In ${req.locationName}, current conditions are assessed as ${state.tier.toUpperCase()} (${state.dataBasis}). ${
        state.tier === 'elevated' || state.tier === 'high' || state.tier === 'severe'
          ? 'Postponing strenuous outdoor workouts and choosing indoor mobility or lower-intensity indoor routines helps reduce avoidable exposure.'
          : 'Light outdoor activity may be reasonable, though checking hourly trends and avoiding busy traffic corridors is still wise.'
      }`;
    keyPoints.push(
      `Data basis: ${state.dataBasis}.`,
      'Early mornings and late evenings often trap pollutants near ground level due to calm winds and temperature inversions.',
      'If exercising outdoors when conditions are moderate, prefer parks or side streets away from heavy traffic.'
    );
  } else if (q.includes('school') || q.includes('parent') || q.includes('child') || q.includes('kid')) {
    answer =
      `Children breathe faster than adults relative to body weight and spend active time outdoors during assembly, recess, and physical education.\n\n` +
      `For schools in ${req.locationName}, communications should share the verified data source (${state.dataBasis}) clearly and calmly—avoiding alarm while recommending practical indoor alternatives when air quality is Poor, Very Poor, or Severe.`;
    keyPoints.push(
      `Current assessment: ${state.dataBasis}.`,
      'Move morning assembly and strenuous PT indoors when conditions are elevated.',
      'Set up no-idling zones at school drop-off and pickup gates to cut localized tailpipe exhaust.'
    );
  } else if (q.includes('indoor') || q.includes('ventilation') || q.includes('window') || q.includes('cook') || q.includes('incense') || q.includes('purifier')) {
    answer =
      `Indoor air quality depends on both outdoor air entering through windows and indoor sources like cooking fumes, incense (agarbatti/dhoop), mosquito coils, and resuspended dust.\n\n` +
      `In ${req.locationName} (${state.dataBasis}), you can lower avoidable indoor exposure by controlling indoor combustion first and timing window ventilation to lower-pollution afternoon hours when outdoor air eases.`;
    keyPoints.push(
      'Eliminate avoidable indoor smoke: skip incense, dhoop, and burning mosquito coils indoors.',
      'Run kitchen exhaust fans or open a kitchen vent while frying or tempering (tadka).',
      'Use damp mopping and wet dusting instead of dry brooming so settled particles are not kicked back into the air.',
      'Keep windows closed during morning/evening pollution peaks.'
    );
  } else if (q.includes('mask') || q.includes('n95') || q.includes('n99')) {
    answer =
      `Well-fitted particulate respirators (such as certified N95 or FFP2 masks) are designed to filter fine particles like PM2.5, whereas standard cloth or loose surgical masks allow fine particles to bypass around the edges.\n\n` +
      `In ${req.locationName} (${state.dataBasis}), masks are most relevant for unavoidable outdoor commutes along high-traffic corridors during Poor, Very Poor, or Severe conditions. Note that masks do not filter gaseous pollutants like NO₂ or CO.`;
    keyPoints.push(
      'Fit matters: a snug seal around the nose and chin is essential for N95/FFP2 filtration.',
      'Masks are not a substitute for reducing outdoor exertion or improving indoor air practices.',
      'Consult a healthcare professional before using tight-fitting respirators if you have heart or respiratory conditions.'
    );
  } else if (q.includes('no2') || q.includes('o3') || q.includes('ozone') || q.includes('so2') || q.includes('co') || q.includes('gas')) {
    answer =
      `Beyond particulates, urban air contains gaseous pollutants: Nitrogen Dioxide (NO₂) from vehicle exhaust and power generation, ground-level Ozone (O₃) formed by sunlight reacting with emissions, Sulphur Dioxide (SO₂) from fuel combustion, and Carbon Monoxide (CO) from incomplete combustion.\n\n` +
      `${liveSnapshot}`;
    keyPoints.push(
      'CPCB calculates 24-hour averages for NO₂ and SO₂, and 8-hour averages for CO and O₃.',
      'Ozone typically peaks in the sunny afternoon, whereas NO₂ and CO often peak during morning/evening traffic.',
      'Avoiding idling vehicles and ensuring kitchen ventilation helps reduce localized NO₂ and CO.'
    );
  } else if (q.includes('aqi') || q.includes('cpcb') || q.includes('forecast') || q.includes('model') || q.includes('source')) {
    answer =
      `AirCircle strictly separates ground monitoring-station observations from atmospheric model forecasts.\n\n` +
      `India's official CPCB National Air Quality Index (NAQI) requires validated station measurements: at least 3 pollutants (including PM2.5 or PM10) and at least 16 hours of valid data. ${
        req.observations?.available
          ? `Currently, ${req.observations.stationName ?? 'station'} data is shown (${state.dataBasis}).`
          : `Because an authorized live CPCB station feed is currently unavailable, AirCircle refuses to fabricate an official AQI and instead shows Open-Meteo's Copernicus CAMS model forecast separately.`
      }`;
    keyPoints.push(
      liveSnapshot,
      'For India, Open-Meteo CAMS global forecast has ~45 km spatial resolution and 3-hourly base updates.',
      'Model forecasts represent regional conditions and cannot capture street-level traffic or burning hotspots.'
    );
  } else if (q.includes('community') || q.includes('apartment') || q.includes('carpool') || q.includes('idling')) {
    answer =
      `Collective community action directly reduces avoidable local emissions around homes and schools where families spend most of their time.\n\n` +
      `Communities in ${req.locationName} can coordinate high-impact, zero-cost campaigns—such as no-idling rules at apartment basements and school gates, shared office/school carpools, and composting garden leaves instead of burning them.`;
    keyPoints.push(
      'Launch a No-Idling Drop-off Zone at school gates and apartment security barriers.',
      'Coordinate morning carpools along shared metro or office corridors.',
      'Track participation and completed actions on the Community Actions board.'
    );
  } else {
    answer =
      `Here is the current environmental picture for ${req.locationName}:\n\n` +
      `• Overall Assessment: ${state.tier.toUpperCase()} (${state.dataBasis}).\n` +
      `• Pollutant Snapshot: ${liveSnapshot}\n\n` +
      `Recommended focus right now: ${
        state.tier === 'elevated' || state.tier === 'high' || state.tier === 'severe'
          ? 'shift strenuous outdoor exercise indoors, keep windows closed during morning/evening peaks, eliminate indoor smoke (incense/coils), and coordinate indoor alternatives with schools.'
          : 'review hourly forecast trends before outdoor routines, maintain smoke-free indoor air, and support community no-idling efforts.'
      }`;
    keyPoints.push(
      `Data basis: ${state.dataBasis}.`,
      req.observations?.available
        ? 'Validated station readings are displayed separately from model forecasts.'
        : 'Official CPCB station observations are unavailable; Open-Meteo model estimates are shown separately.',
      'Follow official CPCB, NCDC, and local municipal advisories for health-related decisions.'
    );
  }

  return {
    answer,
    keyPoints,
    uncertaintyNote: req.observations?.available
      ? 'Station readings reflect the monitoring site vicinity; street-level and indoor concentrations can still differ.'
      : 'Model-based estimates (such as CAMS ~45 km grid) smooth out local traffic or burning hotspots and cannot replace official ground stations.',
    sources,
    medicalDisclaimer:
      'AirCircle provides environmental information only, not medical advice or diagnosis. Consult qualified healthcare professionals and official public-health advisories for health decisions.',
    usedFallback: true,
    generatedAt: new Date().toISOString(),
  };
}

export async function explainWithGemini(req: AiExplainRequest): Promise<AiExplainResponse> {
  const gemini = getGeminiClient();
  if (!gemini) {
    return buildDeterministicExplainFallback(req);
  }

  const context = buildCompactDataContext(req.locationName, req.forecast, req.observations);
  const prompt = `You are AirCircle AI, a trustworthy environmental intelligence assistant.
Answer the user's question using ONLY the supplied environmental context and established CPCB/NCDC public-health principles.

Strict Rules:
1. Explain in clear, calm, plain language.
2. Never invent pollutant numbers, AQI scores, or monitoring stations not present in the context.
3. Explicitly distinguish between official CPCB station observations and Open-Meteo model forecasts.
4. Identify uncertainty (e.g., ~45 km model grid vs street-level variation, or missing station data).
5. Never provide medical diagnoses or treatment advice; recommend official public-health guidance.
6. Return JSON matching:
{
  "answer": string,
  "keyPoints": string[],
  "uncertaintyNote": string,
  "sources": string[]
}

User Question: ${JSON.stringify(req.question)}
Environmental Context: ${JSON.stringify(context)}`;

  try {
    const response = await gemini.client.models.generateContent({
      model: gemini.model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const text = response.text?.trim();
    if (!text) throw new Error('Empty Gemini response');

    const parsed = GeminiExplainSchema.parse(JSON.parse(text));
    return {
      answer: parsed.answer,
      keyPoints: parsed.keyPoints,
      uncertaintyNote: parsed.uncertaintyNote,
      sources: parsed.sources,
      medicalDisclaimer:
        'AirCircle AI explains environmental data only and does not provide medical diagnosis or treatment advice. Consult official public-health guidance for health decisions.',
      usedFallback: false,
      generatedAt: new Date().toISOString(),
    };
  } catch {
    return buildDeterministicExplainFallback(req);
  }
}
