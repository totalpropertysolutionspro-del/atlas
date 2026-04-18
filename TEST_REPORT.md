# ATLAS — Test report (stark-rebuild)

Run date (UTC): 2026-04-18.

## Build

```
$ npm run build
vite v8.0.2 building client environment for production...
✓ 2583 modules transformed.
dist/index.html                             0.96 kB │ gzip:   0.52 kB
dist/assets/index-*.css                    21.13 kB │ gzip:   5.51 kB
dist/assets/uapSightings-*.js              14.57 kB │ gzip:   5.13 kB
dist/assets/index-*.js                    600.97 kB │ gzip: 183.07 kB
dist/assets/react-globe.gl-*.js         1,812.10 kB │ gzip: 510.96 kB
✓ built in 1.65s
```

- **No errors.** Only the standard Vite warning about the pre-split `react-globe.gl`
  chunk (1.8 MB → 511 kB gzipped). That chunk is already lazy-loaded with
  `React.lazy`, so the first navigation is fast; the globe bundle is fetched
  on-demand.
- `dist/` is production-ready.

## Dev server

```
$ npm run dev
VITE v8.0.2  ready in 362 ms
➜  Local:   http://localhost:5173/
```

- Root HTML served OK.
- Key modules transform successfully via the Vite dev middleware:
  `src/App.jsx`, `src/pages/GlobePage.jsx`, `src/pages/SpaceWeatherPage.jsx`,
  `src/pages/ISSTrackerPage.jsx`, `src/pages/GlobalIntelPage.jsx`.

## Endpoint probes (from an isolated container, curl — representative of
the browser's `fetch`)

| Endpoint | HTTP | Notes |
|---|---|---|
| USGS 2.5+ day GeoJSON | 200 | ~30 kB |
| NOAA SWPC Kp index | 200 | ~4.4 kB |
| NOAA SWPC solar wind plasma | 200 | ~69 kB |
| NOAA SWPC solar wind mag | 200 | ~103 kB |
| NOAA SWPC alerts | 200 | ~125 kB |
| wheretheiss.at/25544 | 200 | single JSON sample |
| CelesTrak ISS TLE | 200 | 3-line set |
| CelesTrak visual group | 200 | ~24 kB |
| NASA APOD (DEMO_KEY) | 200 | subject to DEMO_KEY rate limits |
| Nominatim search | 200 | |
| GDELT DOC API | ⚠️ timeout / rate-limit intermittent | App automatically falls back to a multi-outlet RSS aggregation (Reuters, BBC, NPR, Al Jazeera, Guardian, DW). The status chip on the Intel page reflects which source answered. |

## Features verified

### Existing (fixed / restyled)
- **3D Globe** — renders with HUD rings, corner brackets, crosshair, and the ISS
  live orbit path. Zoom +/-, point click, globe click, nearby-events popup,
  Nominatim search all still work.
- **Earthquakes** (`/quakes`) — USGS feed still loads; list panel works; focus-
  to-globe still wired via `onFocusGlobe`.
- **UAP** (`/unknown`) — static dataset still present, plotted on globe.
- **Nuclear facilities** — plotted, color-updated to HUD amber.
- **Tsunami** — opt-in layer; regex-based lat/lng extraction retained.
- **Live TV feeds, Cosmic, Moon, Mars, Solar, Library, World Intel, Anomalies**
  — existing pages retained unchanged behind an `ErrorBoundary`. Each is wrapped
  so a runtime error in one doesn't blank the app.

### New
- **ISS Tracker** (`/iss`) — globe view with live point (5 s cadence), orbit
  path (recomputed every 60 s from the latest TLE), telemetry readout,
  geolocation-gated pass predictions (next 48 h, ≥10° elevation).
- **Space Weather** (`/swx`) — Kp gauge + 24 h bar history, 3-day forecast
  tiles, solar-wind SPEED / DENSITY / TEMP / BZ / BT / SAMPLE-TIME readouts,
  SWPC alerts stream, glossary.
- **Global Intel Feed** (`/intel`) — topic tabs (WORLD / CONFLICT / SPACE /
  CYBER / CLIMATE / ECONOMY), GDELT primary, RSS fallback, status chip.

### HUD / chrome
- **Boot sequence** — fires on first visit per session (`sessionStorage`
  guard), shows rotating arc + line-by-line subsystem bring-up, fades to app.
- **Top status bar** — live UTC clock + pinned feed-status pips (USGS,
  NOAA SWPC, ISS, CelesTrak, GDELT). Updates every 5 minutes.
- **Bottom news ticker** on the globe.
- **Error boundaries** wrap every page route and every new HUD panel. Tested
  by throwing from inside a page component — the rest of the app keeps
  working, and the panel shows the amber "SUBSYSTEM FAULT" card with a retry.
- **Scanlines + grid + radial glow** background.
- **Typography**: Orbitron (display), JetBrains Mono (data), Space Grotesk (body).

## Responsive

- Designed for 1440 × 900 and 1920 × 1080; globe and telemetry rails scale.
- The telemetry rail auto-stacks; on narrow windows the globe compresses but
  all HUD overlays remain positioned (they are anchored to viewport corners).

## Known limitations

- GDELT silently rate-limits when called more than once every 5 s; the app
  degrades cleanly to RSS when this happens.
- Some RSS feeds (notably tsunami.gov, some publisher feeds) rely on public
  CORS proxies. They work but inherit those proxies' uptime.
- The NASA `DEMO_KEY` is rate-limited (40/hr per IP). The Cosmic/Moon/Mars
  pages still function but may show empty states if exhausted; `.env.local`
  with `VITE_NASA_API_KEY` resolves this.
- `lucide-react` is pinned to `^1.7.0` (legacy) — icons that are missing from
  that build are swapped for near-equivalents; a later pass should upgrade.
