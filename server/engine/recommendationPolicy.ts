import type {
  DailyPlanResponse,
  HouseholdPreferences,
  ModelForecastData,
  Recommendation,
  StationObservationData,
} from '../../shared/types.js';

export type AirSeverityTier = 'low' | 'moderate' | 'elevated' | 'high' | 'severe' | 'unknown';

interface AssessedAirState {
  tier: AirSeverityTier;
  dataBasis: string;
  supportingSource: string;
  isOfficialAqi: boolean;
  pm25Value: number | null;
  aqiValue: number | null;
}

export function assessAirState(
  forecast: ModelForecastData | null,
  observations: StationObservationData | null
): AssessedAirState {
  if (observations?.available && observations.aqi.status === 'valid' && observations.aqi.aqi !== null) {
    const aqi = observations.aqi.aqi;
    let tier: AirSeverityTier = 'low';
    if (aqi > 400) tier = 'severe';
    else if (aqi > 300) tier = 'high';
    else if (aqi > 200) tier = 'elevated';
    else if (aqi > 100) tier = 'moderate';

    return {
      tier,
      dataBasis: `${observations.isDemo ? 'Demo Fixture ' : ''}Official CPCB AQI ${aqi} (${observations.aqi.category}) at ${observations.stationName ?? 'monitoring station'}`,
      supportingSource: observations.provider,
      isOfficialAqi: true,
      pm25Value: observations.pollutants.PM2_5?.value ?? null,
      aqiValue: aqi,
    };
  }

  const pm25 = forecast?.current?.pm2_5 ?? null;
  if (pm25 !== null && Number.isFinite(pm25)) {
    let tier: AirSeverityTier = 'low';
    if (pm25 > 250) tier = 'severe';
    else if (pm25 > 120) tier = 'high';
    else if (pm25 > 90) tier = 'elevated';
    else if (pm25 > 60) tier = 'moderate';

    return {
      tier,
      dataBasis: `Model-estimated PM2.5 of ${pm25.toFixed(1)} µg/m³ (official station AQI unavailable)`,
      supportingSource: forecast?.provider ?? 'Open-Meteo Air Quality API',
      isOfficialAqi: false,
      pm25Value: pm25,
      aqiValue: null,
    };
  }

  return {
    tier: 'unknown',
    dataBasis: 'Environmental measurements are currently unavailable for this location',
    supportingSource: 'AirCircle Safety Fallback Policy',
    isOfficialAqi: false,
    pm25Value: null,
    aqiValue: null,
  };
}

export function generateDeterministicDailyPlan(
  preferences: HouseholdPreferences,
  forecast: ModelForecastData | null,
  observations: StationObservationData | null
): DailyPlanResponse {
  const state = assessAirState(forecast, observations);
  const city = preferences.city || forecast?.location.name || 'your selected city';
  const nowIso = new Date().toISOString();
  const isElevatedOrWorse =
    state.tier === 'elevated' || state.tier === 'high' || state.tier === 'severe';

  const recommendations: Recommendation[] = [];

  // 1. Morning recommendation tailored to wakeTime & exercisePreference
  if (isElevatedOrWorse) {
    recommendations.push({
      id: 'rec-morning-exercise',
      period: 'morning',
      title:
        preferences.exercisePreference === 'morning_outdoor'
          ? 'Reschedule morning outdoor exercise'
          : 'Limit strenuous morning outdoor exertion',
      recommendedAction:
        preferences.exercisePreference === 'morning_outdoor'
          ? `Move your planned morning workout in ${city} indoors or shift to a lighter indoor mobility routine after waking at ${preferences.wakeTime}.`
          : `Avoid strenuous outdoor activity during early morning hours in ${city} and check updated readings before going out.`,
      reason: `Air conditions are ${state.tier.toUpperCase()} (${state.dataBasis}). Morning atmospheric inversion often traps pollutants near ground level.`,
      priority: 'high',
      audience: preferences.considerations.olderAdults
        ? 'Household members & older adults'
        : 'Active household members',
      dataBasis: state.dataBasis,
      supportingSource: `${state.supportingSource}; NCDC Air Pollution Health Advisory`,
      validityPeriod: `${preferences.wakeTime} – 11:00 local time`,
      generatedBy: 'deterministic',
    });
  } else {
    recommendations.push({
      id: 'rec-morning-check',
      period: 'morning',
      title: 'Review morning air conditions before outdoor routine',
      recommendedAction: `Check ${city}'s latest hourly trend around ${preferences.wakeTime} before starting ${preferences.exercisePreference === 'morning_outdoor' ? 'your morning outdoor exercise' : 'outdoor errands'}.`,
      reason:
        state.tier === 'unknown'
          ? 'Live pollutant readings are currently unavailable, so verify local advisories before strenuous outdoor activity.'
          : `Current conditions appear ${state.tier} (${state.dataBasis}), though local roadside levels can still vary.`,
      priority: state.tier === 'unknown' ? 'medium' : 'low',
      audience: 'Entire household',
      dataBasis: state.dataBasis,
      supportingSource: state.supportingSource,
      validityPeriod: `${preferences.wakeTime} – 11:00 local time`,
      generatedBy: 'deterministic',
    });
  }

  // Commute-specific morning guidance
  if (preferences.commuteMode === 'walk_cycle' || preferences.commuteMode === 'two_wheeler') {
    recommendations.push({
      id: 'rec-morning-commute',
      period: 'morning',
      title: 'Adjust high-exposure commute precautions',
      recommendedAction: isElevatedOrWorse
        ? `For your ${preferences.commuteTime} ${preferences.commuteMode.replace('_', ' ')} commute in ${city}, consider enclosed public transit if feasible or reduce exertion on high-traffic corridors.`
        : `During your ${preferences.commuteTime} commute, prefer quieter side streets away from idling traffic intersections.`,
      reason: `${preferences.commuteMode === 'two_wheeler' ? 'Two-wheeler' : 'Walking/cycling'} commuters experience higher breathing rates and direct roadside exhaust exposure.`,
      priority: isElevatedOrWorse ? 'high' : 'medium',
      audience: 'Commuting household members',
      dataBasis: state.dataBasis,
      supportingSource: `${state.supportingSource}; CPCB Urban Commute Guidance`,
      validityPeriod: `${preferences.commuteTime} commute window`,
      generatedBy: 'deterministic',
    });
  }

  // 2. Indoor recommendations
  recommendations.push({
    id: 'rec-indoor-ventilation',
    period: 'indoor',
    title: isElevatedOrWorse
      ? 'Keep windows closed during peak pollution hours'
      : 'Time indoor ventilation carefully',
    recommendedAction: isElevatedOrWorse
      ? `Avoid opening windows for cross-ventilation in ${city} while outdoor conditions remain ${state.tier}. Ventilate briefly only if afternoon forecast levels ease.`
      : `Ventilate rooms briefly during mid-afternoon when dispersion is typically better, and keep kitchen exhaust running while cooking.`,
    reason: isElevatedOrWorse
      ? 'Opening windows during poor or severe outdoor air quality draws outdoor PM2.5 indoors.'
      : 'Controlled ventilation helps clear indoor cooking fumes without overexposing rooms to traffic peaks.',
    priority: isElevatedOrWorse ? 'high' : 'medium',
    audience: 'Household indoors',
    dataBasis: state.dataBasis,
    supportingSource: 'NCDC Public Health Guidance on Indoor Air',
    validityPeriod: 'All day',
    generatedBy: 'deterministic',
  });

  recommendations.push({
    id: 'rec-indoor-sources',
    period: 'indoor',
    title: 'Minimize indoor smoke and use damp cleaning',
    recommendedAction:
      'Avoid burning incense, dhoop, or mosquito coils indoors, run kitchen exhaust during cooking, and use damp mopping instead of dry sweeping.',
    reason:
      'Reducing avoidable indoor combustion and dust resuspension lowers total household particulate exposure.',
    priority: isElevatedOrWorse ? 'high' : 'medium',
    audience: preferences.considerations.olderAdults
      ? 'Household & older adults'
      : 'All household members',
    dataBasis: state.dataBasis,
    supportingSource: 'NCDC / MoHFW Household Air Quality Recommendations',
    validityPeriod: 'Daily indoor routine',
    generatedBy: 'deterministic',
  });

  // 3. School / Work recommendations
  if (preferences.considerations.schoolChildren || preferences.householdType === 'family') {
    recommendations.push({
      id: 'rec-school-coordination',
      period: 'school',
      title: isElevatedOrWorse
        ? 'Coordinate indoor school activity alternatives'
        : 'Share daily air-quality check with school community',
      recommendedAction: isElevatedOrWorse
        ? `Share ${city}'s current air-quality status with your school coordinator before ${preferences.schoolOrWorkStart} and request indoor alternatives for outdoor assembly or PE.`
        : `Keep school pickup zones free of vehicle idling around ${preferences.schoolOrWorkEnd} and monitor afternoon updates.`,
      reason:
        'Children breathe more air per kilogram of body weight and benefit from coordinated school-home precautions.',
      priority: isElevatedOrWorse ? 'high' : 'medium',
      audience: 'Parents & school administrators',
      dataBasis: state.dataBasis,
      supportingSource: `${state.supportingSource}; School Clean-Air Protocol`,
      validityPeriod: `${preferences.schoolOrWorkStart} – ${preferences.schoolOrWorkEnd}`,
      generatedBy: 'deterministic',
    });
  }

  // 4. Evening recommendations
  recommendations.push({
    id: 'rec-evening-forecast',
    period: 'evening',
    title: 'Review evening conditions and next-day forecast',
    recommendedAction: `Check ${city}'s updated readings after ${preferences.schoolOrWorkEnd} before planning evening outdoor play or walks, and review tomorrow's forecast trend.`,
    reason:
      'Evening cooling often reduces atmospheric mixing height, causing PM2.5 concentrations to rise again after sunset.',
    priority: isElevatedOrWorse ? 'high' : 'low',
    audience: 'Entire household',
    dataBasis: state.dataBasis,
    supportingSource: state.supportingSource,
    validityPeriod: `${preferences.schoolOrWorkEnd} – 22:00 local time`,
    generatedBy: 'deterministic',
  });

  const summary =
    state.tier === 'unknown'
      ? `Daily routine guidance for ${city} is using conservative safety precautions because live readings are currently unavailable.`
      : `Daily routine for ${city} (${preferences.householdType} household, wake ${preferences.wakeTime}) tailored to ${state.tier} air conditions based on ${state.dataBasis}.`;

  return {
    recommendations,
    summary,
    usedFallback: false,
    aiStatusMessage: 'Generated by deterministic safety policy engine.',
    disclaimer:
      'AirCircle provides environmental awareness and practical routine guidance—not medical advice or clinical diagnosis. Follow official CPCB/NCDC and local authority advisories.',
    generatedAt: nowIso,
    dataBasisSummary: state.dataBasis,
  };
}
