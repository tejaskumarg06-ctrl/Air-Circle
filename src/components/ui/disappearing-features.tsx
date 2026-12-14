import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Activity, BookOpen, Cpu, ShieldCheck } from 'lucide-react';
import type { ModelForecastData, StationObservationData } from '../../../shared/types';
import { formatLocalTime } from '../../utils/formatters';

interface DisappearingFeaturesProps {
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
}

export function DisappearingFeatures({
  forecast,
  observations,
}: DisappearingFeaturesProps) {
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start start', 'end end'],
  });

  // Sequential disappearing / appearing Apple-style scroll choreography
  const opacity1 = useTransform(scrollYProgress, [0, 0.2, 0.28], [1, 1, 0]);
  const y1 = useTransform(scrollYProgress, [0, 0.2, 0.28], [0, 0, -28]);
  const scale1 = useTransform(scrollYProgress, [0, 0.2, 0.28], [1, 1, 0.96]);

  const opacity2 = useTransform(scrollYProgress, [0.22, 0.32, 0.48, 0.56], [0, 1, 1, 0]);
  const y2 = useTransform(scrollYProgress, [0.22, 0.32, 0.48, 0.56], [28, 0, 0, -28]);
  const scale2 = useTransform(scrollYProgress, [0.22, 0.32, 0.48, 0.56], [0.96, 1, 1, 0.96]);

  const opacity3 = useTransform(scrollYProgress, [0.5, 0.6, 0.75, 0.82], [0, 1, 1, 0]);
  const y3 = useTransform(scrollYProgress, [0.5, 0.6, 0.75, 0.82], [28, 0, 0, -28]);
  const scale3 = useTransform(scrollYProgress, [0.5, 0.6, 0.75, 0.82], [0.96, 1, 1, 0.96]);

  const opacity4 = useTransform(scrollYProgress, [0.77, 0.86, 1], [0, 1, 1]);
  const y4 = useTransform(scrollYProgress, [0.77, 0.86, 1], [28, 0, 0]);
  const scale4 = useTransform(scrollYProgress, [0.77, 0.86, 1], [0.96, 1, 1]);

  const retrievedLabel = forecast
    ? formatLocalTime(forecast.retrievedAt, forecast.timezone)
    : 'Not yet loaded';

  return (
    <section
      ref={targetRef}
      aria-label="Transparency and methodology scroll showcase"
      className="relative h-[260vh] rounded-3xl border border-slate-200/80 bg-gradient-to-b from-[#F8FAFC] via-white to-[#EEF5F5]"
    >
      <div className="sticky top-16 flex h-[76vh] min-h-[480px] items-center px-5 sm:px-10">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-12">
          {/* Left: Disappearing / Appearing Apple-style typography stack */}
          <div className="relative h-64 lg:col-span-6">
            <motion.div
              style={{ opacity: opacity1, y: y1, scale: scale1 }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#E6F4F4] px-3 py-1 text-xs font-semibold text-[#0D4F56]">
                <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                01 • Model Forecast Attribution
              </span>
              <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#0F292E] sm:text-4xl">
                Open-Meteo CAMS Transparency
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#526D73] sm:text-base">
                Every forecast displays its Copernicus CAMS grid limitations (~45 km spatial resolution, 3-hourly base updates) and exact retrieval timestamp ({retrievedLabel}).
              </p>
            </motion.div>

            <motion.div
              style={{ opacity: opacity2, y: y2, scale: scale2 }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                02 • Official Indian AQI Rules
              </span>
              <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#0F292E] sm:text-4xl">
                Strict CPCB NAQI Validation
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#526D73] sm:text-base">
                Official Indian AQI is computed only from validated ground measurements: ≥3 pollutants (including PM2.5 or PM10), ≥16 hours of data, and proper 24h/8h averaging.
              </p>
            </motion.div>

            <motion.div
              style={{ opacity: opacity3, y: y3, scale: scale3 }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                03 • Public Health Grounding
              </span>
              <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#0F292E] sm:text-4xl">
                NCDC & MoHFW Aligned
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#526D73] sm:text-base">
                Indoor smoke avoidance, damp cleaning, and school activity precautions follow official Indian public-health guidance—never unverified medical claims.
              </p>
            </motion.div>

            <motion.div
              style={{ opacity: opacity4, y: y4, scale: scale4 }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#0F292E]">
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                04 • Deterministic AI Guardrails
              </span>
              <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#0F292E] sm:text-4xl">
                AI Explains. Rules Protect.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#526D73] sm:text-base">
                AirCircle AI uses Zod-validated structured outputs and can never invent pollutant values or override deterministic safety priorities.
              </p>
            </motion.div>
          </div>

          {/* Right: Apple-style frosted glass visual state card */}
          <div className="relative h-72 lg:col-span-6">
            <motion.div
              style={{ opacity: opacity1, scale: scale1 }}
              className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white/85 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#526D73]">
                <span>Open-Meteo Model Feed</span>
                <span className="rounded-full bg-[#E6F4F4] px-2.5 py-0.5 text-[#0D4F56]">
                  {forecast?.isDemo ? 'Demo Fixture' : 'Live CAMS'}
                </span>
              </div>
              <div>
                <p className="text-4xl font-bold tracking-tight text-[#0F292E]">
                  {forecast?.current.pm2_5 != null ? `${forecast.current.pm2_5.toFixed(1)} µg/m³` : '—'}
                </p>
                <p className="mt-1 text-xs text-[#526D73]">
                  Current model-estimated PM2.5 • {forecast?.location.name ?? 'Selected Location'}
                </p>
              </div>
              <p className="text-xs text-[#526D73]">
                {forecast?.spatialResolutionNote ?? 'Regional grid estimate shown separately from ground stations.'}
              </p>
            </motion.div>

            <motion.div
              style={{ opacity: opacity2, scale: scale2 }}
              className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white/85 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#526D73]">
                <span>CPCB Station Adapter</span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900">
                  {observations?.available ? 'Station Active' : 'Honest Unavailability'}
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight text-[#0F292E]">
                  {observations?.available && observations.aqi.aqi !== null
                    ? `CPCB AQI ${observations.aqi.aqi} (${observations.aqi.category})`
                    : 'No Silent Substitution'}
                </p>
                <p className="mt-2 text-xs text-[#526D73]">
                  {observations?.statusMessage ??
                    'Official monitoring-station observations are currently unavailable.'}
                </p>
              </div>
              <p className="text-xs font-medium text-[#0F6B73]">
                Methodology: CPCB 8-Pollutant Linear Breakpoint Interpolation
              </p>
            </motion.div>

            <motion.div
              style={{ opacity: opacity3, scale: scale3 }}
              className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white/85 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#526D73]">
                <span>Public Health Reference</span>
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-sky-900">NCDC / MoHFW</span>
              </div>
              <ul className="space-y-2 text-sm text-[#0F292E]">
                <li>• Reduce indoor combustion (incense, coils, smoke)</li>
                <li>• Damp mopping instead of dry sweeping</li>
                <li>• School indoor PT protocols during Poor/Severe periods</li>
              </ul>
              <p className="text-xs text-[#526D73]">
                Informational guidance only—consult official advisories for medical decisions.
              </p>
            </motion.div>

            <motion.div
              style={{ opacity: opacity4, scale: scale4 }}
              className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white/85 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#526D73]">
                <span>AI Safety Architecture</span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-900">
                  Zod Validated
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight text-[#0F292E]">
                  Zero Hallucinated Metrics
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#526D73]">
                  AirCircle separates deterministic safety policy rules from Gemini natural-language explanations, falling back cleanly whenever external keys are absent.
                </p>
              </div>
              <p className="text-xs font-medium text-[#0F6B73]">
                Scroll below to test the CPCB AQI Validation Sandbox ↓
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
