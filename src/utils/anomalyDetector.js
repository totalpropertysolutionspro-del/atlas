/**
 * ATLAS Anomaly Detection Engine
 * Analyzes earthquake, space weather, UAP, nuclear, and bigfoot data
 * to surface patterns, clusters, and cross-domain correlations.
 */

import { NUCLEAR_FACILITIES } from '../data/nuclearFacilities'
import { BIGFOOT_SIGHTINGS } from '../data/bigfootSightings'

// Haversine distance in km
function distKm(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

// Find closest nuclear facility to a point
function closestNuclear(lat, lng) {
  let best = null
  let bestDist = Infinity
  for (const f of NUCLEAR_FACILITIES) {
    const d = distKm(lat, lng, f.lat, f.lng)
    if (d < bestDist) { bestDist = d; best = f }
  }
  return { facility: best, distKm: bestDist }
}

// Centroid of a set of points
function centroid(points) {
  const lat = points.reduce((s, p) => s + p.lat, 0) / points.length
  const lng = points.reduce((s, p) => s + p.lng, 0) / points.length
  return { lat, lng }
}

// ---- EARTHQUAKE ANALYSIS ----

function analyzeEarthquakes(earthquakes) {
  const anomalies = []
  const now = Date.now()
  const h24 = 24 * 60 * 60 * 1000
  const recent = earthquakes.filter(q => (now - new Date(q.time || q.timestamp || now).getTime()) < h24)

  // Cluster detection — group quakes within 150km of each other
  const used = new Set()
  for (let i = 0; i < recent.length; i++) {
    if (used.has(i)) continue
    const cluster = [recent[i]]
    for (let j = i + 1; j < recent.length; j++) {
      if (used.has(j)) continue
      if (distKm(recent[i].lat, recent[i].lng, recent[j].lat, recent[j].lng) <= 150) {
        cluster.push(recent[j])
        used.add(j)
      }
    }
    used.add(i)

    if (cluster.length >= 3) {
      const maxMag = Math.max(...cluster.map(q => q.mag || 0))
      const center = centroid(cluster)
      const isSwarm = cluster.length >= 5
      const severity = isSwarm ? 'high' : cluster.length >= 5 ? 'medium' : 'low'

      anomalies.push({
        id: `eq-cluster-${i}-${Date.now()}`,
        type: 'earthquake_cluster',
        severity: isSwarm ? 'high' : (maxMag >= 5.5 ? 'medium' : 'low'),
        title: `Earthquake ${isSwarm ? 'Swarm' : 'Cluster'} Detected`,
        description: `${cluster.length} earthquakes (max M${maxMag.toFixed(1)}) within 150km radius in last 24 hours.${isSwarm ? ' Possible swarm activity — elevated risk of larger event.' : ''}`,
        data: cluster,
        timestamp: now,
        location: center,
      })
    }

    // High magnitude individual quake (M6.5+)
    if (cluster.length === 1 && (cluster[0].mag || 0) >= 6.5) {
      const q = cluster[0]
      anomalies.push({
        id: `eq-major-${q.id || i}-${Date.now()}`,
        type: 'earthquake_major',
        severity: q.mag >= 7.5 ? 'critical' : q.mag >= 7.0 ? 'high' : 'medium',
        title: `Major Earthquake M${q.mag?.toFixed(1)}`,
        description: `Significant seismic event detected: M${q.mag?.toFixed(1)} at ${q.place || q.label || 'unknown location'}, depth ${q.depth || '?'}km.`,
        data: [q],
        timestamp: now,
        location: { lat: q.lat, lng: q.lng },
      })
    }
  }

  // Nuclear proximity alert — any M4+ quake within 80km of nuclear facility
  for (const q of recent) {
    if ((q.mag || 0) >= 4.0) {
      const { facility, distKm: d } = closestNuclear(q.lat, q.lng)
      if (d <= 80 && facility) {
        anomalies.push({
          id: `eq-nuclear-${q.id || q.lat}-${Date.now()}`,
          type: 'earthquake_nuclear_proximity',
          severity: q.mag >= 5.5 ? 'critical' : 'high',
          title: `Earthquake Near Nuclear Facility`,
          description: `M${q.mag?.toFixed(1)} earthquake detected ${d.toFixed(0)}km from ${facility.name} (${facility.state}). ${facility.note || ''}.`,
          data: [q],
          timestamp: now,
          location: { lat: q.lat, lng: q.lng },
          nearbyFacility: facility,
        })
      }
    }
  }

  return anomalies
}

// ---- SPACE WEATHER ANALYSIS ----

function analyzeSpaceWeather(spaceWeatherData) {
  const anomalies = []
  if (!spaceWeatherData) return anomalies
  const now = Date.now()

  const { kpIndex, solarWindSpeed, solarFlares, bz } = spaceWeatherData

  // Geomagnetic storm G3+ (Kp >= 7)
  if (kpIndex != null && kpIndex >= 7) {
    anomalies.push({
      id: `sw-geomag-${Date.now()}`,
      type: 'space_weather_alert',
      severity: kpIndex >= 8 ? 'critical' : 'high',
      title: `Geomagnetic Storm G${kpIndex >= 9 ? '5' : kpIndex >= 8 ? '4' : '3'} Detected`,
      description: `Kp index ${kpIndex.toFixed(1)} — severe geomagnetic storming in progress. Power grid, GPS, and radio disruption possible.`,
      data: [spaceWeatherData],
      timestamp: now,
      location: null,
    })
  }

  // High solar wind speed spike
  if (solarWindSpeed != null && solarWindSpeed >= 600) {
    anomalies.push({
      id: `sw-wind-${Date.now()}`,
      type: 'space_weather_alert',
      severity: solarWindSpeed >= 800 ? 'high' : 'medium',
      title: `Extreme Solar Wind Speed`,
      description: `Solar wind at ${Math.round(solarWindSpeed)} km/s — well above normal (400 km/s). Potential geomagnetic impact incoming.`,
      data: [spaceWeatherData],
      timestamp: now,
      location: null,
    })
  }

  // Strong southward Bz (increases storm potential)
  if (bz != null && bz <= -15) {
    anomalies.push({
      id: `sw-bz-${Date.now()}`,
      type: 'space_weather_alert',
      severity: bz <= -20 ? 'high' : 'medium',
      title: `Strong Southward IMF Detected`,
      description: `Interplanetary magnetic field Bz = ${bz} nT (strongly southward). Geomagnetic activity likely in next 1-3 hours.`,
      data: [spaceWeatherData],
      timestamp: now,
      location: null,
    })
  }

  // X-class solar flare
  if (Array.isArray(solarFlares)) {
    const xFlares = solarFlares.filter(f => f?.classType?.startsWith?.('X'))
    if (xFlares.length > 0) {
      const peak = xFlares.reduce((a, b) => {
        const av = parseFloat(a.classType?.replace('X', '') || 0)
        const bv = parseFloat(b.classType?.replace('X', '') || 0)
        return av > bv ? a : b
      }, xFlares[0])
      anomalies.push({
        id: `sw-flare-${Date.now()}`,
        type: 'space_weather_alert',
        severity: parseFloat(peak?.classType?.replace('X', '') || 0) >= 5 ? 'critical' : 'high',
        title: `X-Class Solar Flare: ${peak?.classType}`,
        description: `Major solar flare (${peak?.classType}) detected from Region ${peak?.activeRegionNum || 'unknown'}. Radio blackout and radiation storm possible.`,
        data: xFlares,
        timestamp: now,
        location: null,
      })
    }
  }

  return anomalies
}

// ---- UAP ANALYSIS ----

function analyzeUAP(uapSightings, earthquakes) {
  const anomalies = []
  const now = Date.now()

  // UAP near nuclear facilities (< 80km)
  const nuclearProximity = uapSightings.filter(s => {
    const { distKm: d } = closestNuclear(s.lat, s.lng)
    return d <= 80
  })

  for (const s of nuclearProximity) {
    const { facility, distKm: d } = closestNuclear(s.lat, s.lng)
    anomalies.push({
      id: `uap-nuclear-${s.id}-${Date.now()}`,
      type: 'uap_pattern',
      severity: 'high',
      title: `UAP Sighting Near Nuclear Facility`,
      description: `${s.location} sighting (${s.date}) is ${d.toFixed(0)}km from ${facility.name} (${facility.state}). ${s.description?.slice(0, 120)}...`,
      data: [s],
      timestamp: now,
      location: { lat: s.lat, lng: s.lng },
      nearbyFacility: facility,
    })
  }

  // UAP cluster (3+ sightings within 200km)
  const used = new Set()
  for (let i = 0; i < uapSightings.length; i++) {
    if (used.has(i)) continue
    const cluster = [uapSightings[i]]
    for (let j = i + 1; j < uapSightings.length; j++) {
      if (used.has(j)) continue
      if (distKm(uapSightings[i].lat, uapSightings[i].lng, uapSightings[j].lat, uapSightings[j].lng) <= 200) {
        cluster.push(uapSightings[j])
        used.add(j)
      }
    }
    used.add(i)
    if (cluster.length >= 3) {
      const center = centroid(cluster)
      anomalies.push({
        id: `uap-cluster-${i}-${Date.now()}`,
        type: 'uap_pattern',
        severity: cluster.length >= 5 ? 'high' : 'medium',
        title: `UAP Activity Cluster Detected`,
        description: `${cluster.length} documented UAP sightings within 200km radius of ${cluster[0].location}. Multiple independent witness accounts.`,
        data: cluster,
        timestamp: now,
        location: center,
      })
    }
  }

  return anomalies
}

// ---- BIGFOOT PATTERN ANALYSIS ----

function analyzeBigfoot(bigfootSightings) {
  const anomalies = []
  const now = Date.now()

  // Cluster detection for bigfoot
  const used = new Set()
  for (let i = 0; i < bigfootSightings.length; i++) {
    if (used.has(i)) continue
    const cluster = [bigfootSightings[i]]
    for (let j = i + 1; j < bigfootSightings.length; j++) {
      if (used.has(j)) continue
      if (distKm(bigfootSightings[i].lat, bigfootSightings[i].lng, bigfootSightings[j].lat, bigfootSightings[j].lng) <= 250) {
        cluster.push(bigfootSightings[j])
        used.add(j)
      }
    }
    used.add(i)
    if (cluster.length >= 4) {
      const center = centroid(cluster)
      const highCred = cluster.filter(s => s.credibility >= 4)
      anomalies.push({
        id: `bf-cluster-${i}-${Date.now()}`,
        type: 'cryptid_pattern',
        severity: highCred.length >= 3 ? 'medium' : 'low',
        title: `Bigfoot Activity Zone`,
        description: `${cluster.length} documented sightings within 250km of ${cluster[0].location}. ${highCred.length} high-credibility reports with physical evidence.`,
        data: cluster,
        timestamp: now,
        location: center,
      })
    }
  }

  return anomalies
}

// ---- CROSS-DOMAIN CORRELATIONS ----

function analyzeCorrelations(earthquakes, uapSightings, bigfootSightings) {
  const anomalies = []
  const now = Date.now()
  const h24 = 24 * 60 * 60 * 1000
  const recentQuakes = earthquakes.filter(q => {
    const t = q.time || q.timestamp
    return t && (now - new Date(t).getTime()) < h24
  })

  for (const q of recentQuakes) {
    if ((q.mag || 0) < 4.0) continue

    // Find UAP sightings within 200km of earthquake
    const nearUAP = uapSightings.filter(s => distKm(q.lat, q.lng, s.lat, s.lng) <= 200)
    // Find nuclear facilities within 120km
    const { facility, distKm: nucDist } = closestNuclear(q.lat, q.lng)
    const nuclearNear = nucDist <= 120

    if (nearUAP.length > 0 && nuclearNear) {
      anomalies.push({
        id: `corr-critical-${q.id || q.lat}-${Date.now()}`,
        type: 'correlation',
        severity: 'critical',
        title: `CRITICAL: Earthquake + UAP + Nuclear Correlation`,
        description: `M${q.mag?.toFixed(1)} earthquake near ${facility.name} (${nucDist.toFixed(0)}km away) with ${nearUAP.length} UAP sighting(s) within 200km. Multi-domain anomaly cluster.`,
        data: [q, ...nearUAP],
        timestamp: now,
        location: { lat: q.lat, lng: q.lng },
        nearbyFacility: facility,
      })
    } else if (nearUAP.length >= 2) {
      anomalies.push({
        id: `corr-uap-quake-${q.id || q.lat}-${Date.now()}`,
        type: 'correlation',
        severity: 'medium',
        title: `Earthquake + UAP Area Correlation`,
        description: `M${q.mag?.toFixed(1)} earthquake with ${nearUAP.length} historical UAP sightings within 200km. Region of elevated interest.`,
        data: [q, ...nearUAP],
        timestamp: now,
        location: { lat: q.lat, lng: q.lng },
      })
    }
  }

  // Bigfoot + UAP in same region
  for (const bf of bigfootSightings) {
    if (bf.credibility < 4) continue
    const nearUAP = uapSightings.filter(s => distKm(bf.lat, bf.lng, s.lat, s.lng) <= 150)
    if (nearUAP.length >= 2) {
      anomalies.push({
        id: `corr-bf-uap-${bf.id}-${Date.now()}`,
        type: 'correlation',
        severity: 'low',
        title: `UAP + Cryptid Activity Overlap`,
        description: `High-credibility Bigfoot report at ${bf.location} correlates with ${nearUAP.length} UAP sightings within 150km. Possible shared phenomenon region.`,
        data: [bf, ...nearUAP],
        timestamp: now,
        location: { lat: bf.lat, lng: bf.lng },
      })
    }
  }

  return anomalies
}

// ---- MAIN EXPORT ----

/**
 * analyzeData — master anomaly detection function
 * @param {Array} earthquakes - USGS earthquake objects with lat/lng/mag/time
 * @param {Object|null} spaceWeather - { kpIndex, solarWindSpeed, bz, solarFlares }
 * @param {Array} uapSightings - UAP sighting objects with lat/lng
 * @returns {Array} anomaly objects sorted by severity
 */
export function analyzeData(earthquakes = [], spaceWeather = null, uapSightings = []) {
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 }

  const all = [
    ...analyzeEarthquakes(earthquakes),
    ...analyzeSpaceWeather(spaceWeather),
    ...analyzeUAP(uapSightings, earthquakes),
    ...analyzeBigfoot(BIGFOOT_SIGHTINGS),
    ...analyzeCorrelations(earthquakes, uapSightings, BIGFOOT_SIGHTINGS),
  ]

  // Deduplicate by title (keep highest severity)
  const seen = new Map()
  for (const a of all) {
    const key = a.title
    if (!seen.has(key) || severityOrder[a.severity] < severityOrder[seen.get(key).severity]) {
      seen.set(key, a)
    }
  }

  return [...seen.values()].sort((a, b) =>
    (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9)
  )
}

export { distKm, closestNuclear, NUCLEAR_FACILITIES, BIGFOOT_SIGHTINGS }
