# ATLAS · World Intel Command Center

A futuristic Tony Stark / J.A.R.V.I.S.-style HUD dashboard that streams real-time
planetary intel: seismic activity, space weather, the ISS, global news, and more.
Pure static SPA — no backend required.

## Features

- **3D Globe** (react-globe.gl) with animated HUD rings, corner brackets, crosshair,
  a live telemetry rail, a link-status rail, and a scrolling global-intel ticker.
- **Live ISS Tracker**: plots the station in real time (5 s cadence via
  `wheretheiss.at`), draws a ±46 min orbit trail from the latest CelesTrak TLE,
  and computes visible-pass predictions for your geolocation (consent required).
- **Space Weather** (NOAA SWPC): Kp index + gauge + 24 h history, 3-day Kp
  forecast, solar-wind speed / density / Bz / Bt, and official SWPC alerts.
- **Global Intel Feed** (GDELT DOC API with multi-outlet RSS fallback):
  filterable by world / conflict / space / cyber / climate / economy.
- **Earthquakes** (USGS 2.5+ M / 24 h), **satellites** (CelesTrak visual),
  **UAP/UFO**, nuclear facilities, tsunami, bigfoot — all layerable.
- **Boot sequence** on first load, a **top status bar** with live feed indicators,
  and **error boundaries** so one broken feed never blanks the app.

## Quickstart

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # static output to ./dist
npm run preview
```

## Configuration

All data sources are free and either no-auth or demo-key:

| Source | Env var | Default |
|---|---|---|
| NASA APOD / NEO / EPIC / Mars | `VITE_NASA_API_KEY` | `DEMO_KEY` (rate-limited) |

Create `.env.local` for production keys:

```
VITE_NASA_API_KEY=your-nasa-key
```

## Architecture

- Stateless SPA. Page switching is a single `activePage` switch in `src/App.jsx`.
- Design system lives in `src/hud.css` (`--hud-*` tokens) + `src/components/hud/*`.
- Data fetchers in `src/utils/*` — each hook-free and individually testable.
- The react-globe.gl bundle (~1.8 MB) is code-split via `React.lazy`.

## Deploy

Any static host works (Netlify, Vercel, Cloudflare Pages). Point the build at
`dist/` and publish. No serverless functions needed.
