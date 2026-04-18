/**
 * NOAA SWPC data fetchers. All endpoints are free and unauthenticated and
 * (as of 2026-04) allow browser-origin requests — no proxy needed.
 *
 * Documentation: https://services.swpc.noaa.gov/
 */

const BASE = 'https://services.swpc.noaa.gov'

async function json(url, ms = 8000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms) })
  if (!r.ok) throw new Error(`${url} -> ${r.status}`)
  return r.json()
}

/** Planetary K-index, 3-hour cadence. Returns { time, kp }[]. */
export async function fetchKpIndex() {
  const data = await json(`${BASE}/products/noaa-planetary-k-index.json`)
  if (!Array.isArray(data) || data.length < 2) return []
  const header = data[0]
  const iTime = header.indexOf('time_tag')
  const iKp   = header.indexOf('Kp')
  return data.slice(1).map(row => ({
    time: row[iTime],
    kp: Number(row[iKp]),
  })).filter(d => !isNaN(d.kp))
}

/** 1-hour cadence Kp forecast (next ~3 days). */
export async function fetchKpForecast() {
  // Uses the NOAA 3-day forecast narrative; fallback to the 1m Kp if unavailable.
  try {
    const data = await json(`${BASE}/products/noaa-planetary-k-index-forecast.json`)
    if (!Array.isArray(data) || data.length < 2) return []
    const hdr = data[0]
    const iT = hdr.indexOf('time_tag')
    const iKp = hdr.indexOf('kp')
    return data.slice(1).map(row => ({ time: row[iT], kp: Number(row[iKp]) })).filter(d => !isNaN(d.kp))
  } catch {
    return []
  }
}

/** Realtime solar wind plasma (1-min). Returns latest sample. */
export async function fetchSolarWind() {
  const data = await json(`${BASE}/products/solar-wind/plasma-1-day.json`)
  if (!Array.isArray(data) || data.length < 2) return null
  // Header row: ["time_tag","density","speed","temperature"]
  for (let i = data.length - 1; i > 0; i--) {
    const [t, density, speed, temp] = data[i]
    if (speed != null && speed !== '') {
      return { time: t, density: Number(density), speed: Number(speed), temp: Number(temp) }
    }
  }
  return null
}

/** Realtime solar wind magnetic field (1-min). */
export async function fetchSolarMag() {
  const data = await json(`${BASE}/products/solar-wind/mag-1-day.json`)
  if (!Array.isArray(data) || data.length < 2) return null
  // ["time_tag","bx_gsm","by_gsm","bz_gsm","lon_gsm","lat_gsm","bt"]
  for (let i = data.length - 1; i > 0; i--) {
    const row = data[i]
    if (row[3] != null && row[3] !== '') {
      return { time: row[0], bz: Number(row[3]), bt: Number(row[6]) }
    }
  }
  return null
}

/** Recent space-weather alerts (30-day cache). */
export async function fetchAlerts(limit = 8) {
  const data = await json(`${BASE}/products/alerts.json`)
  if (!Array.isArray(data)) return []
  return data.slice(0, limit).map(a => ({
    time: a.issue_datetime,
    productId: a.product_id,
    message: (a.message || '').trim(),
  }))
}

/** Aurora viewline forecast — an array of [lon, lat, value]. */
export async function fetchAuroraMap() {
  try {
    const data = await json(`${BASE}/json/ovation_aurora_latest.json`)
    return data
  } catch {
    return null
  }
}

/** Extract a human-readable kind from an alert message's first non-blank line. */
export function alertKind(msg = '') {
  const line = msg.split(/\r?\n/).find(l => l.trim())
  if (!line) return 'ALERT'
  if (/WATCH/i.test(line))   return 'WATCH'
  if (/WARNING/i.test(line)) return 'WARNING'
  if (/ALERT/i.test(line))   return 'ALERT'
  if (/SUMMARY/i.test(line)) return 'SUMMARY'
  if (/FORECAST/i.test(line))return 'FORECAST'
  return 'NOTICE'
}

export function kpSeverity(kp) {
  if (kp >= 7) return { level: 'severe', color: 'var(--hud-red)',   label: 'G3+ STORM' }
  if (kp >= 5) return { level: 'storm',  color: 'var(--hud-amber)', label: 'G1–G2 STORM' }
  if (kp >= 4) return { level: 'active', color: 'var(--hud-amber-hot)', label: 'ACTIVE' }
  return          { level: 'quiet',  color: 'var(--hud-green)', label: 'QUIET' }
}
