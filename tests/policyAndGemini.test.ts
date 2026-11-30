import { describe, expect, it } from 'vitest';
import {
  DEFAULT_HOUSEHOLD_PREFERENCES,
  getDemoDelhiForecast,
} from '../server/data/demoFixtures.js';
import { generateDeterministicDailyPlan } from '../server/engine/recommendationPolicy.js';
import { getDemoDelhiStationObservation } from '../server/providers/cpcbProvider.js';
import {
  buildDeterministicExplainFallback,
  GeminiExplainSchema,
  GeminiPlanEnhancementSchema,
} from '../server/services/geminiService.js';

describe('Recommendation Policy Engine & Gemini Schema Validation', () => {
  it('generates distinct tailored recommendations based on air quality and schedule', () => {
    const demoForecast = getDemoDelhiForecast();
    const demoObs = getDemoDelhiStationObservation();
    const planHigh = generateDeterministicDailyPlan(
      DEFAULT_HOUSEHOLD_PREFERENCES,
      demoForecast,
      demoObs
    );

    expect(planHigh.recommendations.length).toBeGreaterThanOrEqual(4);
    expect(planHigh.recommendations.some((r) => r.priority === 'high')).toBe(true);
    expect(planHigh.recommendations.every((r) => r.reason.length > 10 && r.dataBasis.length > 5)).toBe(true);

    // Clean air scenario should yield lower priority / different actions
    const cleanForecast = {
      ...demoForecast,
      current: { ...demoForecast.current, pm2_5: 18, pm10: 32 },
    };
    const planLow = generateDeterministicDailyPlan(
      {
        ...DEFAULT_HOUSEHOLD_PREFERENCES,
        city: 'Bengaluru',
        commuteMode: 'walk_cycle',
        considerations: { schoolChildren: false, olderAdults: false, outdoorWorkers: false },
      },
      cleanForecast,
      null
    );

    expect(planLow.summary).toContain('Bengaluru');
    expect(planLow.recommendations.some((r) => r.id === 'rec-morning-commute')).toBe(true);
    expect(planLow.recommendations[0].priority).toBe('low');
  });

  it('validates Gemini structured output schemas strictly', () => {
    const validExplain = GeminiExplainSchema.safeParse({
      answer: 'Model-estimated PM2.5 is elevated today due to calm morning winds.',
      keyPoints: ['PM2.5 is 115 µg/m³ (model estimate).', 'Official station data is unavailable.'],
      uncertaintyNote: 'CAMS global model has ~45 km resolution.',
      sources: ['Open-Meteo Air Quality API', 'NCDC Guidance'],
    });
    expect(validExplain.success).toBe(true);

    const invalidExplain = GeminiExplainSchema.safeParse({
      answer: 'Short',
      keyPoints: [],
      uncertaintyNote: '',
      sources: [],
    });
    expect(invalidExplain.success).toBe(false);

    const validPlan = GeminiPlanEnhancementSchema.safeParse({
      summary: 'Tailored daily plan for New Delhi based on demo station AQI.',
      personalizedReasons: [
        { id: 'rec-morning-exercise', reason: 'Morning PM2.5 levels are very poor near ground level.' },
      ],
    });
    expect(validPlan.success).toBe(true);
  });

  it('provides safe deterministic AI fallback when Gemini is unavailable', () => {
    const res = buildDeterministicExplainFallback({
      question: 'What does PM2.5 mean?',
      locationName: 'New Delhi',
      forecast: getDemoDelhiForecast(),
      observations: null,
    });
    expect(res.usedFallback).toBe(true);
    expect(res.answer).toContain('2.5 micrometers');
    expect(res.medicalDisclaimer).toContain('not medical advice');
  });
});
