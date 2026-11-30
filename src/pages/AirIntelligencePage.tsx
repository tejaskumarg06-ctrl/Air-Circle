import { useState } from 'react';
import { AlertTriangle, Clock, MapPin, RefreshCw, Table } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  LocationResult,
  ModelForecastData,
  StationObservationData,
} from '../../shared/types';
import HomeHeroLandingScrollAnimation from '../components/ui/home-hero-landing-scroll-animation';
import { formatLocalTime, getAqiCategoryStyle } from '../utils/formatters';

interface AirIntelligencePageProps {
  location: LocationResult;
  forecast: ModelForecastData | null;
  observations: StationObservationData | null;
  loading: boolean;
  onRefresh: () => void;
  onOpenLocationSearch: () => void;
}

export function AirIntelligencePage({
  location,
  forecast,
  observations,
  loading,
  onRefresh,
  onOpenLocationSearch,
}: AirIntelligencePageProps) {
  const [chartFilter, setChartFilter] = useState<'pm' | 'gases'>('pm');
  const [showTable, setShowTable] = useState(false);

  const aqiValid = observations?.available && observations.aqi.status === 'valid';
  const aqiStyle = getAqiCategoryStyle(aqiValid ? observations.aqi.category : null);

  const pollutantCards = [
    { label: 'PM2.5', value: forecast?.current.pm2_5, unit: 'µg/m³', note: 'Fine particulate matter' },
    { label: 'PM10', value: forecast?.current.pm10, unit: 'µg/m³', note: 'Coarse particulate matter' },
    { label: 'NO₂', value: forecast?.current.no2, unit: 'µg/m³', note: 'Nitrogen dioxide' },
    { label: 'SO₂', value: forecast?.current.so2, unit: 'µg/m³', note: 'Sulphur dioxide' },
    { label: 'O₃', value: forecast?.current.o3, unit: 'µg/m³', note: 'Ground-level ozone' },
    {
      label: 'CO',
      value: forecast?.current.co != null ? forecast.current.co / 1000 : null,
      unit: 'mg/m³',
      note: 'Carbon monoxide (converted from µg/m³)',
    },
  ];

  const hourlyPoints = (forecast?.hourly ?? []).slice(0, 48).map((pt) => ({
    label: `${pt.timestamp.slice(5, 10)} ${pt.timestamp.slice(11, 16)}`,
    pm2_5: pt.pm2_5,
    pm10: pt.pm10,
    no2: pt.no2,
    o3: pt.o3,
    so2: pt.so2,
    isForecast: pt.isForecast,
  }));

  return (
    <div className="space-y-6">
      <HomeHeroLandingScrollAnimation
        locationName={location.name}
        pm25={forecast?.current.pm2_5 ?? null}
        isDemo={forecast?.isDemo ?? false}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0F292E]">Air Intelligence</h2>
          <p className="text-sm text-[#526D73]">
            Transparent separation between official monitoring observations and model-based forecasts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenLocationSearch}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-[#0F292E] hover:bg-slate-50"
          >
            <MapPin className="h-4 w-4 text-[#0F6B73]" aria-hidden="true" />
            {location.name}
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D4F56] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#0F6B73] disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      {/* Section 1: Official Monitoring Station Observations */}
      <section data-animate="card" className="air-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[#0F292E]">
            1. Official Monitoring-Station Observations (CPCB)
          </h3>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {observations?.isDemo ? 'Illustrative Demo Fixture' : 'Official Station Feed'}
          </span>
        </div>

        {aqiValid ? (
          <div className="mt-4 space-y-4">
            <div className={`rounded-xl border p-4 ${aqiStyle.bg} ${aqiStyle.border}`}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Indian National AQI (CPCB)
                  </p>
                  <p className={`mt-1 text-3xl font-bold ${aqiStyle.text}`}>
                    {observations.aqi.aqi} — {observations.aqi.category}
                  </p>
                </div>
                <div className="text-sm text-slate-700">
                  <p className="font-semibold">{observations.stationName}</p>
                  <p>{observations.stationLocation}</p>
                  <p className="text-xs text-slate-600">
                    Observed: {formatLocalTime(observations.observedAt, observations.timezone)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {observations.aqi.subIndices.map((sub) => (
                <div key={sub.pollutant} className="rounded-xl border border-slate-100 bg-[#F6F9F9] p-3">
                  <p className="text-xs font-semibold text-[#526D73]">{sub.pollutant}</p>
                  <p className="mt-1 text-lg font-bold text-[#0F292E]">
                    {sub.concentration} <span className="text-xs font-normal">{sub.unit}</span>
                  </p>
                  <p className="mt-1 text-xs text-[#0F6B73]">
                    Sub-index: {sub.subIndex ?? 'N/A'} ({sub.validHours}h/{sub.averagingPeriodHours}h)
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="text-sm text-amber-950">
              <p className="font-semibold">
                {observations?.statusMessage ??
                  'Official monitoring-station observations are currently unavailable. Model-based air-quality information is shown separately.'}
              </p>
              <p className="mt-1 text-xs text-amber-800">
                CPCB AQI Status: {observations?.aqi.message ?? 'Insufficient validated data to calculate the official Indian AQI.'}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Open-Meteo Model Forecast */}
      <section data-animate="card" className="air-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#0F292E]">
              2. Model-Based Air-Quality Forecast ({forecast?.provider ?? 'Open-Meteo'})
            </h3>
            <p className="text-xs text-[#526D73]">
              {forecast?.modelName ?? 'Copernicus CAMS'} •{' '}
              <Clock className="inline h-3.5 w-3.5" aria-hidden="true" />{' '}
              Retrieved {formatLocalTime(forecast?.retrievedAt, forecast?.timezone)} ({forecast?.timezone ?? location.timezone})
            </p>
          </div>
          <span className="rounded-full bg-[#E6F4F4] px-3 py-1 text-xs font-semibold text-[#0D4F56]">
            {forecast?.isDemo ? 'Demo Model Fixture' : 'Model Estimate'}
          </span>
        </div>

        {/* Pollutant Grid */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {pollutantCards.map((card) => (
            <div key={card.label} className="rounded-xl border border-slate-100 bg-[#F6F9F9] p-4">
              <p className="text-xs font-semibold text-[#526D73]">{card.label}</p>
              <p className="mt-1 text-2xl font-bold text-[#0F292E]">
                {card.value !== null && card.value !== undefined ? card.value.toFixed(1) : '—'}
              </p>
              <p className="text-xs text-[#0F6B73]">{card.unit}</p>
              <p className="mt-1 text-[11px] text-slate-500">{card.note}</p>
            </div>
          ))}
        </div>

        {/* Limitations */}
        {forecast && (
          <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-[#526D73]">
            <p className="font-semibold text-[#0F292E]">Model Scope & Limitations:</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              <li>{forecast.spatialResolutionNote}</li>
              <li>{forecast.temporalResolutionNote}</li>
              {forecast.limitations.map((lim, i) => (
                <li key={i}>{lim}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Section 3: Hourly Trend & Forecast Chart */}
      <section data-animate="card" className="air-card rounded-2xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#0F292E]">
              Hourly Trend & 48-Hour Forecast Timeline
            </h3>
            <p className="text-xs text-[#526D73]">
              Includes past 24h model estimates and upcoming forecast hours.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setChartFilter('pm')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                chartFilter === 'pm'
                  ? 'bg-[#0D4F56] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Particulates (PM2.5 & PM10)
            </button>
            <button
              type="button"
              onClick={() => setChartFilter('gases')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                chartFilter === 'gases'
                  ? 'bg-[#0D4F56] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Gases (NO₂, O₃, SO₂)
            </button>
            <button
              type="button"
              onClick={() => setShowTable((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F292E] hover:bg-slate-50"
            >
              <Table className="h-3.5 w-3.5" aria-hidden="true" />
              {showTable ? 'Hide Data Table' : 'Accessible Table'}
            </button>
          </div>
        </div>

        {hourlyPoints.length > 0 ? (
          <figure>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={hourlyPoints}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#526D73' }} minTickGap={24} />
                  <YAxis tick={{ fontSize: 11, fill: '#526D73' }} unit=" µg" />
                  <Tooltip />
                  <Legend />
                  {chartFilter === 'pm' ? (
                    <>
                      <Line type="monotone" dataKey="pm2_5" name="PM2.5 (µg/m³)" stroke="#0D4F56" dot={false} strokeWidth={2} />
                      <Line type="monotone" dataKey="pm10" name="PM10 (µg/m³)" stroke="#3A6B88" dot={false} strokeWidth={2} />
                    </>
                  ) : (
                    <>
                      <Line type="monotone" dataKey="no2" name="NO₂ (µg/m³)" stroke="#0D4F56" dot={false} strokeWidth={2} />
                      <Line type="monotone" dataKey="o3" name="O₃ (µg/m³)" stroke="#1E8E6E" dot={false} strokeWidth={2} />
                      <Line type="monotone" dataKey="so2" name="SO₂ (µg/m³)" stroke="#D97706" dot={false} strokeWidth={2} />
                    </>
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <figcaption className="mt-2 text-xs text-[#526D73]">
              Model-estimated hourly concentrations for {location.name} ({forecast?.timezone ?? location.timezone}).
            </figcaption>
          </figure>
        ) : (
          <p className="py-12 text-center text-sm text-slate-500">
            No hourly forecast data available to plot.
          </p>
        )}

        {showTable && hourlyPoints.length > 0 && (
          <div className="mt-4 max-h-64 overflow-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-100 text-[#0F292E]">
                <tr>
                  <th className="px-3 py-2">Timestamp</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">PM2.5 (µg/m³)</th>
                  <th className="px-3 py-2">PM10 (µg/m³)</th>
                  <th className="px-3 py-2">NO₂ (µg/m³)</th>
                  <th className="px-3 py-2">O₃ (µg/m³)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hourlyPoints.slice(0, 24).map((row) => (
                  <tr key={row.label}>
                    <td className="px-3 py-2 font-mono">{row.label}</td>
                    <td className="px-3 py-2">{row.isForecast ? 'Forecast' : 'Recent Model'}</td>
                    <td className="px-3 py-2">{row.pm2_5 ?? '—'}</td>
                    <td className="px-3 py-2">{row.pm10 ?? '—'}</td>
                    <td className="px-3 py-2">{row.no2 ?? '—'}</td>
                    <td className="px-3 py-2">{row.o3 ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
