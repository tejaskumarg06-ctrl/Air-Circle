import type { ModelForecastData, StationObservationData } from '../../shared/types';

export function assessAirState(
  forecast: ModelForecastData | null,
  observations: StationObservationData | null
): { isElevated: boolean; basis: string } {
  if (observations?.available && observations.aqi.status === 'valid' && observations.aqi.aqi !== null) {
    return {
      isElevated: observations.aqi.aqi > 200,
      basis: `${observations.isDemo ? 'Demo ' : ''}Official CPCB AQI ${observations.aqi.aqi} (${observations.aqi.category})`,
    };
  }
  const pm25 = forecast?.current.pm2_5 ?? null;
  if (pm25 !== null) {
    return {
      isElevated: pm25 > 90,
      basis: `Open-Meteo model PM2.5 of ${pm25.toFixed(1)} µg/m³`,
    };
  }
  return {
    isElevated: false,
    basis: 'Air-quality readings currently unavailable',
  };
}
