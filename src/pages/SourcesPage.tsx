import { useState } from 'react';
import { BookOpen, Calculator, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { CpcbAqiResult, ModelForecastData, StationObservationData } from '../../shared/types';
import { DisappearingFeatures } from '../components/ui/disappearing-features';
import { calculateCpcbAqiApi } from '../services/api';
import { formatLocalTime } from '../utils/formatters';

interface SourcesPageProps {
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
}

export function SourcesPage({ forecast, observations }: SourcesPageProps) {
  const [pm25, setPm25] = useState('148');
  const [pm10, setPm10] = useState('268');
  const [no2, setNo2] = useState('74');
  const [hours, setHours] = useState('22');
  const [calcResult, setCalcResult] = useState<CpcbAqiResult | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);

  async function runSampleCalculation(e: React.FormEvent) {
    e.preventDefault();
    setCalcError(null);
    try {
      const validH = Number(hours);
      const res = await calculateCpcbAqiApi([
        { pollutant: 'PM2_5', concentration: Number(pm25), unit: 'µg/m³', averagingPeriodHours: 24, validHours: validH },
        { pollutant: 'PM10', concentration: Number(pm10), unit: 'µg/m³', averagingPeriodHours: 24, validHours: validH },
        { pollutant: 'NO2', concentration: Number(no2), unit: 'µg/m³', averagingPeriodHours: 24, validHours: validH },
      ]);
      setCalcResult(res);
    } catch (err) {
      setCalcError(err instanceof Error ? err.message : 'Calculation failed.');
    }
  }

  return (
    <div className="space-y-6">
      <DisappearingFeatures forecast={forecast} observations={observations} />

      <div>
        <h2 className="text-xl font-bold text-[#0F292E]">Sources & Transparency Centre</h2>
        <p className="text-sm text-[#526D73]">
          How AirCircle sources environmental data, validates Indian CPCB AQI, and separates forecasts from ground observations.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section data-animate="card" className="air-card rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#0F292E]">Data Providers & Attribution</h3>
          </div>
          <dl className="mt-4 space-y-3 text-xs text-[#526D73]">
            <div>
              <dt className="font-semibold text-[#0F292E]">1. Open-Meteo Air Quality & Geocoding API</dt>
              <dd className="mt-0.5">
                Provides model-based air-quality forecasts (Copernicus CAMS). For India, CAMS global has ~45 km spatial resolution and 3-hourly updates. Last retrieved:{' '}
                {forecast ? formatLocalTime(forecast.retrievedAt, forecast.timezone) : 'Not loaded'}.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0F292E]">2. CPCB National Air Quality Index (NAQI)</dt>
              <dd className="mt-0.5">
                Official Indian AQI requires validated station measurements: at least 3 pollutants (including PM2.5 or PM10), minimum 16 hours of valid data, 24h averages for particulates/NO₂/SO₂, and 8h averages for CO/O₃. Current status:{' '}
                {observations?.statusMessage ?? 'Unavailable'}.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0F292E]">3. NCDC / MoHFW Public Health Guidance</dt>
              <dd className="mt-0.5">
                Indoor smoke reduction, damp cleaning, and school/household preparedness practices reference India's National Centre for Disease Control advisories.
              </dd>
            </div>
          </dl>
        </section>

        <section data-animate="card" className="air-card rounded-2xl p-6">
          <h3 className="text-base font-semibold text-[#0F292E]">
            Forecasts vs. Ground Observations
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-xs text-[#526D73]">
            <li>
              <strong className="text-[#0F292E]">No silent substitution:</strong> AirCircle never labels an Open-Meteo forecast, US EPA AQI, or European AQI as an official Indian CPCB AQI.
            </li>
            <li>
              <strong className="text-[#0F292E]">Missing-data honesty:</strong> When authorized CPCB station feeds are unavailable or have fewer than 16 hours of data, AirCircle states that official observations or AQI cannot be computed.
            </li>
            <li>
              <strong className="text-[#0F292E]">Street-level vs. grid scale:</strong> City-scale ~45 km model grids smooth out hyperlocal roadside or waste-burning spikes.
            </li>
            <li>
              <strong className="text-[#0F292E]">AI Guardrails:</strong> Gemini cannot alter numerical AQI calculations or invent measurements; deterministic safety rules govern priority actions.
            </li>
          </ul>
        </section>
      </div>

      {/* Interactive CPCB AQI Validator Sandbox */}
      <section data-animate="card" className="air-card rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-[#0F6B73]" aria-hidden="true" />
          <h3 className="text-base font-semibold text-[#0F292E]">
            Interactive CPCB AQI Validation Sandbox
          </h3>
        </div>
        <p className="mt-1 text-xs text-[#526D73]">
          Test the CPCB methodology directly (try setting valid hours below 16 to verify strict rejection).
        </p>

        <form onSubmit={runSampleCalculation} className="mt-4 grid gap-3 sm:grid-cols-5">
          <div>
            <label htmlFor="calc-pm25" className="block text-xs font-semibold text-[#526D73]">
              PM2.5 (24h µg/m³)
            </label>
            <input
              id="calc-pm25"
              type="number"
              step="0.1"
              value={pm25}
              onChange={(e) => setPm25(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="calc-pm10" className="block text-xs font-semibold text-[#526D73]">
              PM10 (24h µg/m³)
            </label>
            <input
              id="calc-pm10"
              type="number"
              step="0.1"
              value={pm10}
              onChange={(e) => setPm10(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="calc-no2" className="block text-xs font-semibold text-[#526D73]">
              NO₂ (24h µg/m³)
            </label>
            <input
              id="calc-no2"
              type="number"
              step="0.1"
              value={no2}
              onChange={(e) => setNo2(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="calc-hours" className="block text-xs font-semibold text-[#526D73]">
              Valid Hours (min 16)
            </label>
            <input
              id="calc-hours"
              type="number"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0D4F56] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F6B73]"
            >
              Validate & Calculate
            </button>
          </div>
        </form>

        {calcError && (
          <p role="alert" className="mt-3 text-xs text-red-700">
            {calcError}
          </p>
        )}

        {calcResult && (
          <div
            className={`mt-4 rounded-xl border p-4 text-xs ${
              calcResult.status === 'valid'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-amber-200 bg-amber-50 text-amber-950'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {calcResult.status === 'valid' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden="true" />
              )}
              <span>{calcResult.message}</span>
            </div>
            {calcResult.validationErrors.length > 0 && (
              <ul className="mt-2 list-disc pl-5">
                {calcResult.validationErrors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
