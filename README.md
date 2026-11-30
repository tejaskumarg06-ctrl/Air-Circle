# AirCircle – Community Clean-Air Action Planner

> **Don't just check the air. Know what to do about it.**

AirCircle is an AI-powered environmental intelligence, household routine planning, and community coordination platform designed for Indian cities (with an extensible global architecture).

## Architecture Overview

- **Frontend (`src/`)**: React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide icons.
  - 9 functional views/flows: Onboarding Dialog, Overview Dashboard, Air Intelligence, My Daily Plan, Indoor Air Assistant, Community Actions, AirCircle AI, Sources & Methodology (with interactive CPCB AQI Sandbox), and Settings.
- **Backend (`server/`)**: Node.js + Express + Zod validation + rate limiting.
  - **Open-Meteo Provider (`server/providers/openMeteo.ts`)**: Geocoding + Copernicus CAMS air-quality forecast with TTL caching, timeouts, and honest ~45 km / 3-hourly model limitations.
  - **CPCB Provider Adapter (`server/providers/cpcbProvider.ts`)**: Extensible official station adapter. Honestly reports unavailability when no authorized CPCB feed is configured; never fabricates live readings or substitutes forecasts as official AQI.
  - **Indian CPCB NAQI Engine (`server/services/cpcbAqi.ts`)**: Implements CPCB 8-pollutant breakpoint interpolation, 24h/8h averaging checks, >=16h data completeness, >=3 pollutants including PM2.5 or PM10, and highest sub-index selection.
  - **Deterministic Policy Engine (`server/engine/recommendationPolicy.ts`)**: Governs safety priorities and household schedule recommendations.
  - **Gemini AI Service (`server/services/geminiService.ts`)**: Server-side `@google/genai` integration with Zod schema validation and automatic deterministic fallback.
  - **Local Persistence (`server/data/store.ts`)**: Persists household preferences, indoor checklist, and community actions with role-based authorization (`member`, `school_coordinator`, `admin`).

## Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Optional configuration in `.env`:
   - `GEMINI_API_KEY`: Enables Gemini-assisted explanations and daily-plan personalization (server-side only). Without it, AirCircle uses its deterministic safety & explanation fallback.
   - `GEMINI_MODEL`: Defaults to `gemini-2.5-flash`.
   - `CPCB_API_URL` / `CPCB_API_KEY`: Optional authorized CPCB-compatible station endpoint.

## Running Locally

```bash
npm install
npm run dev        # Runs Express API (port 3001) + Vite dev server (port 5173)
```

## Production Build & Start

```bash
npm run build
npm start          # Serves built frontend + REST API on http://localhost:3001
```

## Automated Tests

```bash
npm test           # Runs Vitest unit + API integration tests
npm run typecheck  # Typechecks frontend, shared types, and backend
```

## Manual Demonstration Guide

1. Open `http://localhost:3001` (or `http://localhost:5173` in dev).
2. **Overview & Air Intelligence**: View New Delhi's live Open-Meteo model forecast alongside the honest CPCB station unavailability notice. Use **Change City** to search any city via Open-Meteo Geocoding.
3. **Delhi Demo Mode**: Toggle **Demo Mode: ON** in the header (or Settings) to explore the illustrative Delhi winter household & school scenario with clearly labelled Demo CPCB AQI fixtures.
4. **My Daily Plan**: Update household wake time, commute mode, and considerations, then click **Save Routine & Generate Plan**.
5. **Indoor Air Assistant**: Toggle NCDC-referenced checklist items and filter by category.
6. **Community Actions**: Switch between Family/School/Apartment filters, join/complete actions, copy the School Parent Notification, and test role-based permissions (`Community Member` vs `School Coordinator`).
7. **AirCircle AI**: Ask questions or click suggested prompts to inspect structured, source-grounded answers.
8. **Sources & Methodology**: Test the interactive **CPCB AQI Validation Sandbox** (e.g., set valid hours < 16 to verify strict rejection).

## Deployment (Google Cloud Run)

1. Build with `npm run build`.
2. Set `NODE_ENV=production`, `PORT=8080` (or Cloud Run default), and `GEMINI_API_KEY` via Secret Manager.
3. Start with `node dist-server/server/index.js`.

## Known Limitations

- Official live CPCB station feeds require an authorized API endpoint (`CPCB_API_URL`); without one, AirCircle honestly reports station unavailability and displays Open-Meteo model estimates separately.
- Open-Meteo CAMS global forecasts for India have ~45 km spatial resolution and 3-hourly base updates, so they do not capture hyperlocal street-level spikes.
- Default persistence uses local JSON storage (`server/data/runtime-store.json`) and guest/role-switcher mode rather than multi-tenant Firebase Auth.
