# ATLAS Audit — stark-rebuild branch

Audit of the repo at the start of the rebuild. Captured from the HEAD commit `c8e8b96`.

## Architecture overview

- **Framework:** React 19 + Vite 8 + Tailwind 4.
- **3D globe:** `react-globe.gl` (lazy-loaded) + `three` + `satellite.js`.
- **Maps (unused elsewhere but installed):** `leaflet` + `react-leaflet`.
- **Animation:** `framer-motion`.
- **Icons:** `lucide-react` (pinned to `^1.7.0` — very old; most icon names still resolve but many newer icons are missing).
- **No backend.** Pure SPA. No routing library — page switching handled by a single `activePage` state in `App.jsx`.

### Directory layout

- `src/App.jsx` — top-level switch; owns layers state, scan line, search overlay, anomaly markers.
- `src/pages/*` — 11 page components (~3,800 LOC).
- `src/components/*` — 7 components (~1,500 LOC).
- `src/utils/api.js` — a 5-line stub with only `NASA_API_KEY`.
- `src/utils/fetchRSS.js` — cascading RSS proxy fetcher (rss2json → allorigins → corsproxy → direct).
- `src/utils/anomalyDetector.js` — heuristic layer that synthesises "anomalies" by correlating quakes/UAP/nuclear.
- `src/data/*` — static JSON-ish datasets for UAP sightings, nuclear facilities, bigfoot.
- `src/config/layers.js` — layer toggles used by Globe and the layer sidebar.

## Data sources wired today

| Feature | Endpoint | Auth | Status | Notes |
|---|---|---|---|---|
| Earthquakes | `earthquake.usgs.gov/.../2.5_day.geojson` | none | ✅ working, auto-refresh 5 min | capped at 120 features |
| NASA APOD / NEO / EPIC / Mars | `api.nasa.gov` via `NASA_API_KEY` | key (DEMO_KEY default) | ✅ works but rate-limited on DEMO_KEY | wired through pages individually |
| UAP sightings | `src/data/uapSightings.js` (static) | n/a | ⚠️ static data only — no live feed | |
| Bigfoot | static | n/a | fine — cosmetic | |
| Nuclear facilities | static | n/a | fine | |
| Tsunami | `tsunami.gov/events/xml/PAAQAtom.xml` via RSS proxies | none | ⚠️ flaky; region parsing is brittle regex | |
| Satellites (TLE) | `celestrak.org/NORAD/elements/gp.php?GROUP=visual` | none | ✅ works, refresh 15 min; positions propagate every 10 s | |
| RSS aggregation (WorldIntel, LiveFeeds) | various via `fetchRSS.js` | none | ⚠️ works, but heavily reliant on `rss2json.com` which silently rate-limits | |
| Nominatim (globe search) | `nominatim.openstreetmap.org` | none | ✅ works | |
| Live video (LiveFeedsPage) | YouTube embeds | none | ✅ works | |

## Bugs / issues found

1. **No ISS / real-time satellite single-target tracker.** Sat list exists but no dedicated tracker page; no orbit trail; no pass predictions.
2. **No space weather data.** Nothing wired for NOAA SWPC, Kp index, aurora, CME alerts. Big gap vs. the "command center" ambition.
3. **No "global intel" news ticker.** RSS exists but is gated behind a heavy multi-category page, not a live ticker.
4. **No error boundaries.** Any page that throws during render kills the whole app (tested: an intentional throw in `MarsPage` blanks the entire UI).
5. **Silent failures on fetch rejections.** Most effects do `.catch(() => {})`, so when a feed dies the UI just goes empty with no indicator.
6. **`AnomalyPanel` runs on a fake timer.** It renders "anomalies" even before any data has loaded, so the badge count is noisy.
7. **Globe UI looks like a dashboard, not a HUD.** No corner brackets, no telemetry readouts, no animated rings around the globe, no live connection indicators. `hud-card` CSS exists but isn't applied anywhere meaningful.
8. **No boot-up sequence.** A 2.5 s scan line exists; no "INITIALIZING… SYSTEMS ONLINE" sequence.
9. **Typography is Inter / Space Grotesk — fine, but not "Stark".** No monospaced readouts (JetBrains Mono / Space Mono / Orbitron for headers).
10. **Colors are dark-blue + accent; no consistent design tokens.** Every component redefines colors inline; any retheme requires touching every file.
11. **Lucide version `^1.7.0`** — extremely old. It works but pins us out of newer icons (e.g., `Satellite` only because it was in that build). Won't upgrade in this pass (risk), but noted.
12. **`react-globe.gl` bundle is 1.8 MB minified** and is eagerly-pulled by anything importing it. It *is* lazy-loaded via `Suspense` in `GlobePage`, good.
13. **Search bar on globe** uses Nominatim without a `User-Agent`. Works today but the policy says to send one; acceptable for a demo.
14. **CORS: tsunami.gov ATOM** only works through a proxy and only sometimes — the regex-based lat/lng extraction often yields nothing.
15. **No status bar** showing which data sources are live / degraded / down.
16. **Globe pointer interaction:** `onGlobeClick` radius is 1,200 km which is huge; fine for demo.
17. **Layer sidebar** duplicates responsibility with `AnomalyPanel` and `LayerToggleSidebar`; they don't visually cohere.
18. **`App.jsx` non-globe top-bar** renders "ATLAS v2" in lowercase weight with a dim color — it doesn't read like a command-center header.

## What we will do

The rebuild focuses on design uplift plus three new live features; it does not rewrite pages that already work. Specifically:

- Ship a `hud.css` design-token layer + `HudFrame`, `HudPanel`, `HudRing`, `StatusBar`, `BootSequence` components.
- Rebuild `GlobePage` as the HUD centerpiece: corner brackets, animated rings, a left telemetry rail, a right connection-status rail, and a bottom live-news ticker.
- Add live ISS tracking (`wheretheiss.at`) plotted on the globe with an orbit trail, plus a dedicated **ISS** page with pass predictions (geolocation-gated).
- Add a **Space Weather** page with NOAA SWPC Kp index, solar wind, CME alerts, flare notifications, aurora forecast map.
- Add a **Global Intel** ticker strip (GDELT JSON or RSS aggregation — whichever is not rate-limited at call time).
- Add `ErrorBoundary` + skeleton loading states so broken APIs never blank the app.
- Unify nav (add new items, drop dead ones where not used).
- Keep the easter eggs; they're fun.

Not in scope: migrating to a router, rewriting data pages, removing `leaflet` (harmless but unused — low value to strip in this pass).
