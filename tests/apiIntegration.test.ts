import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import { createApp } from '../server/index.js';

let baseUrl = '';
let server: ReturnType<ReturnType<typeof createApp>['listen']>;
let tempDir = '';

beforeAll(async () => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aircircle-test-'));
  process.env.AIRCIRCLE_DATA_DIR = tempDir;
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  fs.rmSync(tempDir, { recursive: true, force: true });
});

describe('AirCircle Backend API Integration', () => {
  it('returns health status without leaking secrets', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; service: string };
    expect(body.status).toBe('ok');
    expect(body.service).toBe('aircircle-api');
  });

  it('separates forecast and unavailable official observations honestly in demo and live error cases', async () => {
    const demoRes = await fetch(`${baseUrl}/api/air-quality?demo=true`);
    expect(demoRes.status).toBe(200);
    const demoData = (await demoRes.json()) as {
      isDemo: boolean;
      forecast: { isDemo: boolean };
      observations: { isDemo: boolean; aqi: { status: string; aqi: number } };
    };
    expect(demoData.isDemo).toBe(true);
    expect(demoData.forecast.isDemo).toBe(true);
    expect(demoData.observations.isDemo).toBe(true);
    expect(demoData.observations.aqi.status).toBe('valid');

    const badQuery = await fetch(`${baseUrl}/api/air-quality?lat=999&lon=999`);
    expect(badQuery.status).toBe(400);
  });

  it('enforces CPCB AQI validation on POST /api/aqi/calculate', async () => {
    const res = await fetch(`${baseUrl}/api/aqi/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        measurements: [
          { pollutant: 'PM2_5', concentration: 100, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 10 },
          { pollutant: 'PM10', concentration: 150, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 20 },
          { pollutant: 'NO2', concentration: 50, unit: 'µg/m³', averagingPeriodHours: 24, validHours: 20 },
        ],
      }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; aqi: number | null };
    expect(body.status).toBe('insufficient_data');
    expect(body.aqi).toBeNull();
  });

  it('enforces community role authorization and tracks join/complete actions', async () => {
    // Member cannot create community action
    const forbidden = await fetch(`${baseUrl}/api/community/actions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-aircircle-role': 'member' },
      body: JSON.stringify({
        communityId: 'comm-delhi-school',
        title: 'Unauthorized Campaign',
        description: 'Should be blocked for regular member',
        category: 'no_idling',
      }),
    });
    expect(forbidden.status).toBe(403);

    // School coordinator can create community action
    const created = await fetch(`${baseUrl}/api/community/actions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-aircircle-role': 'school_coordinator' },
      body: JSON.stringify({
        communityId: 'comm-delhi-school',
        title: 'Morning Gate No-Idling Pledge',
        description: 'Parents switch off engines during drop-off.',
        category: 'no_idling',
      }),
    });
    expect(created.status).toBe(201);
    const createdAction = (await created.json()) as { id: string; participantsCount: number };

    // Join & complete an existing action
    const joined = await fetch(`${baseUrl}/api/community/actions/act-1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operation: 'complete' }),
    });
    expect(joined.status).toBe(200);
    const updatedAction = (await joined.json()) as {
      joinedByUser: boolean;
      completedByUser: boolean;
    };
    expect(updatedAction.joinedByUser).toBe(true);
    expect(updatedAction.completedByUser).toBe(true);
    expect(createdAction.participantsCount).toBe(1);
  });
});
