import { describe, expect, it } from 'vitest';
import {
  calculateCpcbAqi,
  calculateSubIndex,
  interpolateSubIndex,
} from '../server/services/cpcbAqi.js';

describe('CPCB National Air Quality Index (NAQI) calculation', () => {
  it('interpolates PM2.5 breakpoints accurately', () => {
    expect(interpolateSubIndex('PM2_5', 0)).toEqual({ subIndex: 0, category: 'Good' });
    expect(interpolateSubIndex('PM2_5', 30)).toEqual({ subIndex: 50, category: 'Good' });
    expect(interpolateSubIndex('PM2_5', 60)).toEqual({ subIndex: 100, category: 'Satisfactory' });
    expect(interpolateSubIndex('PM2_5', 90)).toEqual({ subIndex: 200, category: 'Moderately Polluted' });
    expect(interpolateSubIndex('PM2_5', 148).category).toBe('Very Poor');
    expect(interpolateSubIndex('PM2_5', 300).category).toBe('Severe');
  });

  it('rejects model forecast inputs from official CPCB AQI calculation', () => {
    const res = calculateCpcbAqi([
      { pollutant: 'PM2_5', concentration: 120, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 24, isModelForecast: true },
      { pollutant: 'PM10', concentration: 200, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 24, isModelForecast: true },
      { pollutant: 'NO2', concentration: 60, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 24, isModelForecast: true },
    ]);
    expect(res.status).toBe('insufficient_data');
    expect(res.aqi).toBeNull();
    expect(res.message).toBe('Insufficient validated data to calculate the official Indian AQI.');
  });

  it('requires at least 3 valid pollutants and at least PM2.5 or PM10', () => {
    // Only 2 pollutants
    const twoPollutants = calculateCpcbAqi([
      { pollutant: 'PM2_5', concentration: 80, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 20 },
      { pollutant: 'NO2', concentration: 50, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 20 },
    ]);
    expect(twoPollutants.status).toBe('insufficient_data');
    expect(twoPollutants.aqi).toBeNull();

    // 3 gases, no PM2.5 or PM10
    const noPm = calculateCpcbAqi([
      { pollutant: 'NO2', concentration: 50, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 20 },
      { pollutant: 'SO2', concentration: 20, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 20 },
      { pollutant: 'CO', concentration: 1.5, unit: 'mg/m³', averagingPeriodHours: 8, validHours: 20 },
    ]);
    expect(noPm.status).toBe('insufficient_data');
    expect(noPm.aqi).toBeNull();
  });

  it('rejects insufficient monitoring hours (< 16h) and invalid averaging periods', () => {
    const lowHours = calculateSubIndex({
      pollutant: 'PM2_5',
      concentration: 100,
      unit: 'µg/m³',
      averagingPeriodHours: 24,
      validHours: 12,
    });
    expect(lowHours.subIndex).toBeNull();
    expect(lowHours.metHoursRequirement).toBe(false);

    const wrongPeriod = calculateSubIndex({
      pollutant: 'CO',
      concentration: 1.5,
      unit: 'mg/m³',
      averagingPeriodHours: 24, // CO requires 8h
      validHours: 20,
    });
    expect(wrongPeriod.subIndex).toBeNull();
  });

  it('rejects negative or NaN concentrations', () => {
    const neg = calculateSubIndex({
      pollutant: 'PM10',
      concentration: -5,
      unit: 'µg/m³',
      averagingPeriodHours: 24,
      validHours: 20,
    });
    expect(neg.subIndex).toBeNull();
  });

  it('selects the highest valid pollutant sub-index as overall AQI', () => {
    const res = calculateCpcbAqi([
      { pollutant: 'PM2_5', concentration: 148, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 22 },
      { pollutant: 'PM10', concentration: 268, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 22 },
      { pollutant: 'NO2', concentration: 74, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 21 },
      { pollutant: 'CO', concentration: 1.9, unit: 'mg/m³', averagingPeriodHours: 8, validHours: 20 },
    ]);
    expect(res.status).toBe('valid');
    expect(res.dominantPollutant).toBe('PM2_5');
    expect(res.aqi).toBeGreaterThan(300);
    expect(res.category).toBe('Very Poor');
  });
});
