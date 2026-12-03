import { motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  CloudSun,
  Info,
  ShieldAlert,
  Sparkles,
  Users,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  CommunityDashboardResponse,
  DailyPlanResponse,
  HouseholdPreferences,
  IndoorChecklistItem,
  LocationResult,
  ModelForecastData,
  StationObservationData,
} from '../../shared/types';
import { useAnimatedNumber } from '../hooks/useGsapAnimations';
import HeroScrollAnimation from '../components/ui/hero-scroll-animation';
import { formatLocalTime, getAqiCategoryStyle } from '../utils/formatters';

export type NavTab =
  | 'overview'
  | 'air'
  | 'planner'
  | 'indoor'
  | 'community'
  | 'ai'
  | 'sources'
  | 'settings';

interface OverviewPageProps {
  location: LocationResult;
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
  plan: DailyPlanResponse | null;
  checklist: IndoorChecklistItem[];
  community: CommunityDashboardResponse | null;
  preferences: HouseholdPreferences;
  isDemo: boolean;
  loadingAir: boolean;
  onNavigate: (tab: NavTab) => void;
  onOpenLocationSearch: () => void;
}

export function OverviewPage({
  location,
  forecast,
  observations,
  plan,
  checklist,
  community,
  preferences,
  isDemo,
  loadingAir,
  onNavigate,
  onOpenLocationSearch,
}: OverviewPageProps) {
  const aqiValid = observations?.available && observations.aqi.status === 'valid';
  const aqiStyle = getAqiCategoryStyle(aqiValid ? observations.aqi.category : null);
  const animatedAqi = useAnimatedNumber(aqiValid ? observations.aqi.aqi : null, 0);
  const animatedPm25 = useAnimatedNumber(forecast?.current.pm2_5, 1);
  const animatedPm10 = useAnimatedNumber(forecast?.current.pm10, 1);
  const animatedNo2 = useAnimatedNumber(forecast?.current.no2, 1);

  const chartData = (forecast?.hourly ?? []).slice(0, 24).map((pt) => ({
    time: pt.timestamp.slice(11, 16),
    pm25: pt.pm2_5,
    pm10: pt.pm10,
  }));

  const completedIndoor = checklist.filter((i) => i.completed).length;
  const totalJoinedActions =
    community?.actions.filter((a) => a.joinedByUser).length ?? 0;
  const totalParticipants =
    community?.actions.reduce((s, a) => s + a.participantsCount, 0) ?? 0;

  return (
    <div className="space-y-6">
      <HeroScrollAnimation />

      {/* Welcome & Current Context */}
      <section
        data-animate="hero"
        className="relative overflow-hidden rounded-2xl border border-teal-900/15 bg-gradient-to-br from-[#0D4F56] via-[#0F6B73] to-[#2B5B75] p-6 text-white shadow-md"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                {location.name}, {location.country}
              </span>
              {isDemo ? (
                <span className="rounded-full bg-amber-300/95 px-3 py-1 text-xs font-semibold text-amber-950">
                  Demo Mode (Illustrative Delhi Scenario)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-50">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" aria-hidden="true" />
                  Live Environmental Feed
                </span>
              )}
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Don't just check the air. Know what to do about it.
            </h2>
            <p className="mt-1.5 text-sm text-teal-50/90">
              Tailored for a{' '}
              <span className="font-semibold text-white">
                {preferences.householdType.replace('_', '-')}
              </span>{' '}
              household in {location.name} • Wake {preferences.wakeTime}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenLocationSearch}
              className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Change City
            </button>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#0D4F56] shadow-sm transition hover:bg-teal-50"
            >
              View Daily Plan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Split Environmental Cards: Official Station vs Model Forecast */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Official CPCB Station Observations */}
        <motion.section
          data-animate="card"
          aria-labelledby="obs-heading"
          whileHover={{ y: -6, scale: 1.015 }}
          whileTap={{ scale: 0.99 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className="air-card flex flex-col justify-between rounded-2xl p-6 hover:border-[#0F6B73]/40 hover:shadow-lg"
        >
          <div>
            <div className="flex items-center justify-between">
              <h3 id="obs-heading" className="text-sm font-semibold uppercase tracking-wider text-[#526D73]">
                Official Monitoring-Station AQI (CPCB)
              </h3>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                {observations?.isDemo ? 'Demo Fixture' : 'Ground Observation'}
              </span>
            </div>

            {aqiValid ? (
              <div className={`mt-4 rounded-xl border p-4 ${aqiStyle.bg} ${aqiStyle.border}`}>
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className={`text-3xl font-bold tabular-nums ${aqiStyle.text}`}>
                      {animatedAqi}
                    </p>
                    <p className={`text-sm font-semibold ${aqiStyle.text}`}>
                      {observations.aqi.category}
                    </p>
                  </div>
                  <div className="text-right text-xs text-slate-700">
                    <p className="font-medium">{observations.stationName}</p>
                    <p>Dominant: {observations.aqi.dominantPollutant}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-amber-950">
                      {observations?.statusMessage ??
                        'Official monitoring-station observations are currently unavailable. Model-based air-quality information is shown separately.'}
                    </p>
                    <p className="mt-1 text-xs text-amber-800">
                      AirCircle never substitutes model forecasts or US/EU AQI as an official Indian CPCB AQI.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <p className="mt-4 text-xs text-[#526D73]">
            {observations?.observedAt
              ? `Observed: ${formatLocalTime(observations.observedAt, observations.timezone)}`
              : 'Source: CPCB Official Station Adapter'}
          </p>
        </motion.section>

        {/* Open-Meteo Model Forecast */}
        <motion.section
          data-animate="card"
          aria-labelledby="forecast-heading"
          whileHover={{ y: -6, scale: 1.015 }}
          whileTap={{ scale: 0.99 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className="air-card flex flex-col justify-between rounded-2xl p-6 hover:border-[#0F6B73]/40 hover:shadow-lg"
        >
          <div>
            <div className="flex items-center justify-between">
              <h3 id="forecast-heading" className="text-sm font-semibold uppercase tracking-wider text-[#526D73]">
                Model-Based Air Forecast (Open-Meteo)
              </h3>
              <span className="rounded-md bg-[#E6F4F4] px-2 py-0.5 text-xs font-medium text-[#0D4F56]">
                {forecast?.isDemo ? 'Demo Fixture' : 'Model Estimate'}
              </span>
            </div>

            {loadingAir ? (
              <div className="mt-4 animate-pulse space-y-3">
                <div className="h-16 rounded-xl bg-slate-100" />
                <div className="h-4 w-2/3 rounded bg-slate-100" />
              </div>
            ) : forecast ? (
              <>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#F6F9F9] p-3">
                    <p className="text-xs text-[#526D73]">PM2.5</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-[#0F292E]">
                      {animatedPm25}
                    </p>
                    <p className="text-[11px] text-[#526D73]">µg/m³</p>
                  </div>
                  <div className="rounded-xl bg-[#F6F9F9] p-3">
                    <p className="text-xs text-[#526D73]">PM10</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-[#0F292E]">
                      {animatedPm10}
                    </p>
                    <p className="text-[11px] text-[#526D73]">µg/m³</p>
                  </div>
                  <div className="rounded-xl bg-[#F6F9F9] p-3">
                    <p className="text-xs text-[#526D73]">NO₂</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-[#0F292E]">
                      {animatedNo2}
                    </p>
                    <p className="text-[11px] text-[#526D73]">µg/m³</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[#526D73]">{forecast.spatialResolutionNote}</p>
              </>
            ) : (
              <p className="mt-4 text-sm text-amber-800">
                Model forecast is currently unavailable. Switch to Demo Mode in Settings or check your connection.
              </p>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-[#526D73]">
            <span>
              {forecast
                ? `Updated: ${formatLocalTime(forecast.retrievedAt, forecast.timezone)}`
                : 'Provider: Open-Meteo Air Quality API'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('air')}
              className="font-semibold text-[#0F6B73] hover:underline"
            >
              Full Air Intelligence →
            </button>
          </div>
        </motion.section>
      </div>

      {/* Trend Chart + Top Daily Recommendations */}
      <div className="grid gap-6 lg:grid-cols-5">
        <figure data-animate="card" className="air-card rounded-2xl p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#0F292E]">
                24-Hour Particulate Trend (Model Estimate)
              </h3>
              <figcaption className="text-xs text-[#526D73]">
                Hourly PM2.5 and PM10 (µg/m³) from {forecast?.provider ?? 'Open-Meteo'}
              </figcaption>
            </div>
            <Activity className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
          </div>
          {chartData.length > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#526D73' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#526D73' }} unit=" µg" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="pm25"
                    name="PM2.5 (µg/m³)"
                    stroke="#0D4F56"
                    fill="#E6F4F4"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="pm10"
                    name="PM10 (µg/m³)"
                    stroke="#3A6B88"
                    fill="#3A6B88"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-60 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
              No chart points available.
            </div>
          )}
        </figure>

        <section data-animate="card" className="air-card rounded-2xl p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#0F292E]">Today's Priority Actions</h3>
            <CloudSun className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
          </div>
          <div className="space-y-3">
            {(plan?.recommendations ?? []).slice(0, 3).map((rec) => (
              <div key={rec.id} className="rounded-xl border border-slate-100 bg-[#F6F9F9] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#0F6B73]">
                    {rec.period}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      rec.priority === 'high'
                        ? 'bg-orange-100 text-orange-900'
                        : 'bg-teal-100 text-teal-900'
                    }`}
                  >
                    {rec.priority} priority
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#0F292E]">{rec.title}</p>
                <p className="mt-1 text-xs text-[#526D73] line-clamp-2">{rec.recommendedAction}</p>
              </div>
            ))}
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            onClick={() => onNavigate('planner')}
            className="air-glow-btn mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D4F56] via-[#0F6B73] to-[#1E8E6E] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Open Full Daily Routine Planner
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </section>
      </div>

      {/* Lower Row: Community, Indoor Progress, AirCircle AI, Sources */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <motion.button
          data-animate="card"
          type="button"
          whileHover={{ y: -6, scale: 1.025 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          onClick={() => onNavigate('community')}
          className="air-card group flex flex-col items-start rounded-2xl p-5 text-left hover:border-[#0F6B73]/40 hover:shadow-lg"
        >
          <div className="rounded-xl bg-[#E6F4F4] p-2.5 transition-transform duration-200 group-hover:scale-110">
            <Users className="h-6 w-6 text-[#0F6B73]" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[#0F292E]">Community Activity</h3>
          <p className="mt-1 text-xs text-[#526D73]">
            {totalParticipants} participants across {community?.communities.length ?? 0} circles •{' '}
            {totalJoinedActions} joined by you
          </p>
        </motion.button>

        <motion.button
          data-animate="card"
          type="button"
          whileHover={{ y: -6, scale: 1.025 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          onClick={() => onNavigate('indoor')}
          className="air-card group flex flex-col items-start rounded-2xl p-5 text-left hover:border-[#1E8E6E]/40 hover:shadow-lg"
        >
          <div className="rounded-xl bg-[#DDF3EB] p-2.5 transition-transform duration-200 group-hover:scale-110">
            <CheckCircle2 className="h-6 w-6 text-[#1E8E6E]" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[#0F292E]">Household Indoor Progress</h3>
          <p className="mt-1 text-xs text-[#526D73]">
            {completedIndoor} of {checklist.length} indoor air actions completed today
          </p>
        </motion.button>

        <motion.button
          data-animate="card"
          type="button"
          whileHover={{ y: -6, scale: 1.025 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          onClick={() => onNavigate('ai')}
          className="air-card group flex flex-col items-start rounded-2xl p-5 text-left hover:border-[#3A6B88]/40 hover:shadow-lg"
        >
          <div className="rounded-xl bg-sky-50 p-2.5 transition-transform duration-200 group-hover:scale-110">
            <Sparkles className="h-6 w-6 text-[#3A6B88]" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[#0F292E]">Ask AirCircle AI</h3>
          <p className="mt-1 text-xs text-[#526D73]">
            Plain-language explanations grounded in your location's actual data
          </p>
        </motion.button>

        <motion.button
          data-animate="card"
          type="button"
          whileHover={{ y: -6, scale: 1.025 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          onClick={() => onNavigate('sources')}
          className="air-card group flex flex-col items-start rounded-2xl p-5 text-left hover:border-[#0D4F56]/40 hover:shadow-lg"
        >
          <div className="rounded-xl bg-slate-100 p-2.5 transition-transform duration-200 group-hover:scale-110">
            <Info className="h-6 w-6 text-[#0D4F56]" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-[#0F292E]">Sources & Transparency</h3>
          <p className="mt-1 text-xs text-[#526D73]">
            CPCB NAQI methodology, Open-Meteo CAMS limits & NCDC references
          </p>
        </motion.button>
      </div>

      {/* Subtle footer note */}
      <div className="flex items-center gap-2 rounded-xl bg-white/70 px-4 py-3 text-xs text-[#526D73]">
        <Building2 className="h-4 w-4 shrink-0 text-[#0F6B73]" aria-hidden="true" />
        <span>
          AirCircle supports informed daily decisions and community coordination. It does not replace official CPCB/NCDC advisories or provide medical diagnosis.
        </span>
      </div>
    </div>
  );
}
