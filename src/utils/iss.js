/**
 * ISS live telemetry and pass predictions.
 *
 * Live position:   https://api.wheretheiss.at/v1/satellites/25544   (CORS-enabled)
 * Pass predictions: computed locally using satellite.js against the latest ISS TLE
 *                   pulled from CelesTrak ("stations" group).
 */

import * as satLib from 'satellite.js'

const WHERE_ISS = 'https://api.wheretheiss.at/v1/satellites/25544'
const TLE_URL   = 'https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE'

export async function fetchISSNow() {
  const r = await fetch(WHERE_ISS, { signal: AbortSignal.timeout(6000) })
  if (!r.ok) throw new Error(`ISS feed: ${r.status}`)
  const d = await r.json()
  return {
    lat: d.latitude,
    lng: d.longitude,
    altKm: d.altitude,
    velocityKmh: d.velocity,
    visibility: d.visibility,
    timestamp: d.timestamp * 1000,
  }
}

/** Parse the ISS TLE and return a satrec, cached in module scope. */
let _cachedTLE = null
let _cachedTLEAt = 0
export async function fetchISSTLE() {
  if (_cachedTLE && Date.now() - _cachedTLEAt < 4 * 60 * 60 * 1000) return _cachedTLE
  const r = await fetch(TLE_URL, { signal: AbortSignal.timeout(6000) })
  if (!r.ok) throw new Error(`ISS TLE: ${r.status}`)
  const text = await r.text()
  const lines = text.trim().split('\n').map(l => l.trim())
  // 3LE: name, line1, line2
  const [name, l1, l2] = lines.slice(-3)
  const satrec = satLib.twoline2satrec(l1, l2)
  _cachedTLE = { name, satrec, raw: [name, l1, l2].join('\n') }
  _cachedTLEAt = Date.now()
  return _cachedTLE
}

function propagateAt(satrec, date) {
  const pv = satLib.propagate(satrec, date)
  if (!pv?.position) return null
  const gmst = satLib.gstime(date)
  const geo = satLib.eciToGeodetic(pv.position, gmst)
  return {
    lat: satLib.degreesLat(geo.latitude),
    lng: satLib.degreesLong(geo.longitude),
    altKm: geo.height,
  }
}

/** Build an orbit path: 90 samples over ±45 minutes from `center` date. */
export function buildOrbitPath(satrec, center = new Date(), minutes = 90, samples = 120) {
  const out = []
  const half = minutes / 2
  for (let i = 0; i < samples; i++) {
    const t = new Date(center.getTime() + (i / (samples - 1) - 0.5) * half * 2 * 60000)
    const p = propagateAt(satrec, t)
    if (p) out.push([p.lat, p.lng, Math.min(0.6, p.altKm / 6371)])
  }
  return out
}

/** Pass predictions — when the ISS rises above `minElDeg` elevation at the observer. */
export function predictPasses(satrec, observer, startMs = Date.now(), hours = 24, minElDeg = 10) {
  const out = []
  const obs = {
    latitude:  satLib.degreesToRadians(observer.lat),
    longitude: satLib.degreesToRadians(observer.lng),
    height:    (observer.altKm || 0) / 1000,
  }
  const stepSec = 30
  const totalSteps = (hours * 3600) / stepSec
  let inPass = false
  let entry = null
  let peak = { el: -90 }

  for (let i = 0; i < totalSteps; i++) {
    const t = new Date(startMs + i * stepSec * 1000)
    const pv = satLib.propagate(satrec, t)
    if (!pv?.position) continue
    const gmst = satLib.gstime(t)
    const look = satLib.ecfToLookAngles(obs, satLib.eciToEcf(pv.position, gmst))
    const elDeg = satLib.radiansToDegrees(look.elevation)

    if (elDeg >= minElDeg) {
      if (!inPass) { inPass = true; entry = t; peak = { el: elDeg, t } }
      if (elDeg > peak.el) peak = { el: elDeg, t }
    } else if (inPass) {
      out.push({ start: entry, peakAt: peak.t, peakEl: peak.el, end: t })
      inPass = false
      entry = null
      peak = { el: -90 }
      if (out.length >= 8) break
    }
  }
  return out
}
