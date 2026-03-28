import { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react'
import { Search, Plus, Minus, X, Zap, Eye, Atom, Footprints, Satellite, Radio, AlertTriangle } from 'lucide-react'
import * as satLib from 'satellite.js'
import { fetchFeed } from '../utils/fetchRSS'
import { NUCLEAR_FACILITIES } from '../data/nuclearFacilities'
import { BIGFOOT_SIGHTINGS } from '../data/bigfootSightings'

const GlobeGL = lazy(() => import('react-globe.gl'))

// --- Color constants ---
const QUAKE_COLOR   = '#FF3B3B'
const UAP_COLOR     = '#39FF14'
const NUCLEAR_COLOR = '#FFD700'
const BIGFOOT_COLOR = '#A0522D'
const TSUNAMI_COLOR = '#FFD700'
const SAT_COLOR     = '#AADDFF'
const ANOMALY_COLOR = '#FF00FF'

// --- Inject pulse keyframe once ---
const PULSE_STYLE_ID = 'globe-pulse-style'
if (typeof document !== 'undefined' && !document.getElementById(PULSE_STYLE_ID)) {
  const s = document.createElement('style')
  s.id = PULSE_STYLE_ID
  s.textContent = `
    @keyframes satPulse {
      0%,100% { box-shadow: 0 0 3px ${SAT_COLOR}; }
      50% { box-shadow: 0 0 12px ${SAT_COLOR}; }
    }
  `
  document.head.appendChild(s)
}

// --- TLE parser (3-line format) ---
function parseTLE(text) {
  const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean)
  const sats = []
  for (let i = 0; i < lines.length; i += 3) {
    const name = lines[i]
    const l1 = lines[i + 1]
    const l2 = lines[i + 2]
    if (!l1?.startsWith('1 ') || !l2?.startsWith('2 ')) continue
    try {
      const satrec = satLib.twoline2satrec(l1, l2)
      if (satrec.error === 0) sats.push({ name, satrec })
    } catch (_) {}
  }
  return sats
}

// --- Propagate all satrecs to current positions ---
function propagateSats(satRecs) {
  const now = new Date()
  const gmst = satLib.gstime(now)
  const pts = []
  for (const { name, satrec } of satRecs) {
    try {
      const pv = satLib.propagate(satrec, now)
      if (!pv?.position || typeof pv.position.x !== 'number') continue
      const geo = satLib.eciToGeodetic(pv.position, gmst)
      const lat = satLib.degreesLat(geo.latitude)
      const lng = satLib.degreesLong(geo.longitude)
      const altKm = Math.max(0, geo.height)
      if (isNaN(lat) || isNaN(lng)) continue
      pts.push({
        id: `sat-${name}`,
        lat,
        lng,
        label: name,
        type: 'satellite',
        color: SAT_COLOR,
        size: 0.12,
        altitude: Math.min(0.6, altKm / 6371),
        altKm: Math.round(altKm),
      })
    } catch (_) {}
  }
  return pts
}

const typeLabels = {
  quake:     '🔴 EARTHQUAKE',
  uap:       '🟢 UAP SIGHTING',
  tsunami:   '⚠️ TSUNAMI WARNING',
  nuclear:   '⚛️ NUCLEAR FACILITY',
  bigfoot:   '🦶 BIGFOOT SIGHTING',
  satellite: '🛰 SATELLITE',
  anomaly:   '🚨 ANOMALY DETECTED',
  area:      '📍 AREA',
}

export default function GlobePage({ focusEvent, onClearFocus, anomalyMarkers = [], layers, onToggleLayer }) {
  const globeRef = useRef(null)
  const containerRef = useRef(null)
  const [globeSize, setGlobeSize] = useState({ w: window.innerWidth, h: window.innerHeight })
  const [ready, setReady] = useState(false)
  const [selectedPoint, setSelectedPoint] = useState(null)
  const [search, setSearch] = useState('')

  // --- Data states ---
  const [earthquakes, setEarthquakes] = useState([])
  const [uapPoints, setUapPoints] = useState([])
  const [nuclearPoints, setNuclearPoints] = useState([])
  const [bigfootPoints, setBigfootPoints] = useState([])
  const [tsunamiPoints, setTsunamiPoints] = useState([])
  const [satRecs, setSatRecs] = useState([])
  const [satPoints, setSatPoints] = useState([])
  const [quakeLastUpdated, setQuakeLastUpdated] = useState(null)
  const [satLastUpdated, setSatLastUpdated] = useState(null)

  // --- Globe size tracks container ---
  useEffect(() => {
    const update = () => setGlobeSize({ w: window.innerWidth, h: window.innerHeight })
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // --- Earthquakes: fetch + auto-refresh every 5 min ---
  const fetchQuakes = useCallback(() => {
    fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson')
      .then(r => r.json())
      .then(data => {
        const pts = data.features.slice(0, 120).map(f => ({
          id: f.id,
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          label: `M${f.properties.mag} — ${f.properties.place}`,
          type: 'quake',
          mag: f.properties.mag,
          depth: f.geometry.coordinates[2],
          time: new Date(f.properties.time).toLocaleString(),
          color: QUAKE_COLOR,
          size: Math.max(0.35, f.properties.mag * 0.22),
          altitude: 0.005,
        }))
        setEarthquakes(pts)
        setQuakeLastUpdated(new Date())
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetchQuakes()
    const interval = setInterval(fetchQuakes, 5 * 60 * 1000) // every 5 min
    return () => clearInterval(interval)
  }, [fetchQuakes])

  // --- UAP data ---
  useEffect(() => {
    import('../data/uapSightings.js').then(m => {
      const pts = m.UAP_SIGHTINGS.map(s => ({
        id: `uap-${s.id}`,
        lat: s.lat,
        lng: s.lng,
        label: `UAP: ${s.location} (${s.date})`,
        type: 'uap',
        description: s.description,
        time: s.date,
        color: UAP_COLOR,
        size: 0.35,
        altitude: 0.005,
      }))
      setUapPoints(pts)
    }).catch(() => {})
  }, [])

  // --- Nuclear facilities ---
  useEffect(() => {
    const pts = NUCLEAR_FACILITIES.map(f => ({
      id: f.id,
      lat: f.lat,
      lng: f.lng,
      label: `${f.type === 'military' ? '⚛ MIL: ' : '⚡ NPP: '}${f.name} (${f.state})`,
      type: 'nuclear',
      description: f.note || (f.type === 'power_plant' ? 'Commercial nuclear power plant' : 'Military nuclear facility'),
      time: `Status: ${f.status}`,
      color: NUCLEAR_COLOR,
      size: f.type === 'military' ? 0.5 : 0.35,
      altitude: 0.005,
      facilityType: f.type,
      status: f.status,
    }))
    setNuclearPoints(pts)
  }, [])

  // --- Bigfoot ---
  useEffect(() => {
    const pts = BIGFOOT_SIGHTINGS.map(s => ({
      id: s.id,
      lat: s.lat,
      lng: s.lng,
      label: `Bigfoot: ${s.location} (${s.date})`,
      type: 'bigfoot',
      description: s.description,
      time: s.date,
      color: BIGFOOT_COLOR,
      size: Math.max(0.25, s.credibility * 0.09),
      altitude: 0.005,
      evidence: s.evidence,
      credibility: s.credibility,
    }))
    setBigfootPoints(pts)
  }, [])

  // --- Tsunami warnings ---
  useEffect(() => {
    if (!layers?.tsunami) { setTsunamiPoints([]); return }
    let cancelled = false
    fetchFeed('https://www.tsunami.gov/events/xml/PAAQAtom.xml')
      .then(items => {
        if (cancelled) return
        const pts = []
        items.forEach((item, i) => {
          const text = `${item.title} ${item.description}`
          const patterns = [
            /(-?\d+\.?\d*)\s*[°]?\s*([NS])[,\s]+(-?\d+\.?\d*)\s*[°]?\s*([EW])/i,
            /lat[:\s]+(-?\d+\.?\d*)[,\s]+l(?:on|ng)[:\s]+(-?\d+\.?\d*)/i,
          ]
          let lat = null, lng = null
          for (const p of patterns) {
            const m = text.match(p)
            if (m) {
              if (m[2] && /[NS]/i.test(m[2])) {
                lat = parseFloat(m[1]) * (m[2].toUpperCase() === 'S' ? -1 : 1)
                lng = parseFloat(m[3]) * (m[4].toUpperCase() === 'W' ? -1 : 1)
              } else { lat = parseFloat(m[1]); lng = parseFloat(m[2]) }
              break
            }
          }
          if (lat === null) {
            const nums = text.match(/-?\d+\.\d+/g)
            if (nums?.length >= 2) {
              const a = parseFloat(nums[0]), b = parseFloat(nums[1])
              if (Math.abs(a) <= 90 && Math.abs(b) <= 180) { lat = a; lng = b }
            }
          }
          if (lat !== null && lng !== null) {
            pts.push({ id: `tsunami-${i}`, lat, lng, label: item.title || 'Tsunami Warning', type: 'tsunami', description: (item.description||'').replace(/<[^>]+>/g,'').slice(0,200), time: item.pubDate || '', color: TSUNAMI_COLOR, size: 0.7, altitude: 0.01 })
          }
        })
        setTsunamiPoints(pts)
      })
      .catch(() => setTsunamiPoints([]))
    return () => { cancelled = true }
  }, [layers?.tsunami])

  // --- Satellites: fetch CelesTrak TLE, refresh every 15 min ---
  const fetchSatellites = useCallback(() => {
    fetch('https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=TLE')
      .then(r => r.text())
      .then(text => {
        const recs = parseTLE(text)
        setSatRecs(recs)
        setSatLastUpdated(new Date())
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetchSatellites()
    const interval = setInterval(fetchSatellites, 15 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchSatellites])

  // --- Update satellite positions every 10 seconds ---
  useEffect(() => {
    if (satRecs.length === 0) return
    const update = () => setSatPoints(propagateSats(satRecs))
    update()
    const interval = setInterval(update, 10_000)
    return () => clearInterval(interval)
  }, [satRecs])

  // --- Anomaly markers from AnomalyPanel ---
  const anomalyPoints = anomalyMarkers
    .filter(a => a.location)
    .map(a => ({
      id: `anomaly-${a.id}`,
      lat: a.location.lat,
      lng: a.location.lng,
      label: `⚠ ANOMALY: ${a.title}`,
      type: 'anomaly',
      description: a.description,
      time: new Date(a.timestamp).toLocaleString(),
      color: a.severity === 'critical' ? '#FF3B3B' : a.severity === 'high' ? '#FF6B35' : a.severity === 'medium' ? '#FFD700' : '#00D4FF',
      size: a.severity === 'critical' ? 0.9 : a.severity === 'high' ? 0.7 : 0.5,
      altitude: 0.01,
      severity: a.severity,
    }))

  // --- Compose active points ---
  const allPoints = [
    ...(layers?.earthquakes ? earthquakes    : []),
    ...(layers?.uap         ? uapPoints      : []),
    ...(layers?.nuclear     ? nuclearPoints  : []),
    ...(layers?.bigfoot     ? bigfootPoints  : []),
    ...(layers?.tsunami     ? tsunamiPoints  : []),
    ...(layers?.satellites  ? satPoints      : []),
    ...anomalyPoints,
  ]

  // --- Haversine: find nearby events ---
  const findNearby = useCallback((lat, lng, radiusKm = 1200) => {
    const R = 6371
    return allPoints.filter(p => {
      if (p.type === 'satellite') return false
      const dLat = (p.lat - lat) * Math.PI / 180
      const dLng = (p.lng - lng) * Math.PI / 180
      const a = Math.sin(dLat/2)**2 + Math.cos(lat*Math.PI/180)*Math.cos(p.lat*Math.PI/180)*Math.sin(dLng/2)**2
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) <= radiusKm
    }).slice(0, 6)
  }, [allPoints])

  // --- Handle focus from other pages ---
  useEffect(() => {
    if (focusEvent && globeRef.current && ready) {
      globeRef.current.pointOfView({ lat: focusEvent.lat, lng: focusEvent.lng, altitude: 1.2 }, 1200)
      setSelectedPoint(focusEvent)
      onClearFocus?.()
    }
  }, [focusEvent, ready])

  // --- Zoom ---
  const handleZoom = (dir) => {
    if (!globeRef.current) return
    const pov = globeRef.current.pointOfView()
    globeRef.current.pointOfView({ ...pov, altitude: Math.max(0.25, Math.min(6, pov.altitude + dir * 0.5)) }, 350)
  }

  // --- Search ---
  const handleSearch = (e) => {
    e.preventDefault()
    if (!search.trim()) return
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(search)}`)
      .then(r => r.json())
      .then(data => {
        if (data[0] && globeRef.current) {
          globeRef.current.pointOfView({ lat: +data[0].lat, lng: +data[0].lon, altitude: 1.5 }, 1200)
        }
      })
      .catch(() => {})
  }

  // --- Globe point label (HTML tooltip) ---
  const pointLabel = (p) => `<div style="
    background:rgba(8,8,18,0.96);
    border:1px solid ${p.color};
    border-radius:8px;
    padding:8px 12px;
    font-family:Inter,sans-serif;
    color:#fff;
    font-size:12px;
    max-width:240px;
    pointer-events:none;
  ">
    <div style="font-weight:700;color:${p.color};margin-bottom:3px;font-size:10px;letter-spacing:0.08em">${typeLabels[p.type] || p.type}</div>
    <div>${p.label}</div>
    ${p.mag ? `<div style="margin-top:3px;font-size:11px;color:#94a3b8">M${p.mag} · ${p.depth}km deep</div>` : ''}
    ${p.type === 'satellite' ? `<div style="margin-top:3px;font-size:11px;color:${SAT_COLOR}">Alt: ${p.altKm} km</div>` : ''}
  </div>`

  // --- Last updated display ---
  const minutesAgo = (d) => {
    if (!d) return null
    const m = Math.floor((Date.now() - d.getTime()) / 60000)
    return m === 0 ? 'just now' : `${m}m ago`
  }

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000008',
        overflow: 'hidden',
        zIndex: 1,
      }}
    >
      {/* 3D Globe — fills entire screen */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {globeSize.w > 0 && (
          <Suspense fallback={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#00D4FF', fontSize: 14, fontFamily: 'Space Grotesk, sans-serif' }}>
              Loading Globe...
            </div>
          }>
            <GlobeGL
              ref={globeRef}
              width={globeSize.w}
              height={globeSize.h}
              globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
              bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
              backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
              atmosphereColor="#1a6aff"
              atmosphereAltitude={0.2}
              pointsData={allPoints}
              pointLat="lat"
              pointLng="lng"
              pointColor="color"
              pointRadius="size"
              pointAltitude="altitude"
              pointLabel={pointLabel}
              onPointClick={(point) => setSelectedPoint({ ...point, nearby: findNearby(point.lat, point.lng) })}
              onGlobeClick={({ lat, lng }) => {
                const nearby = findNearby(lat, lng)
                if (nearby.length > 0) {
                  setSelectedPoint({ lat, lng, label: `${nearby.length} event${nearby.length > 1 ? 's' : ''} nearby`, type: 'area', nearby, color: '#00D4FF' })
                } else {
                  setSelectedPoint(null)
                }
              }}
              onGlobeReady={() => setReady(true)}
              enablePointerInteraction
            />
          </Suspense>
        )}
      </div>

      {/* --- UI overlays --- */}

      {/* Search bar — top center */}
      <div style={{
        position: 'absolute',
        top: 12,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 30,
        width: '90%',
        maxWidth: 380,
      }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(8,8,18,0.85)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(0,212,255,0.28)',
            borderRadius: 10,
            padding: '0 12px',
          }}>
            <Search size={14} color="#00D4FF" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search any location..."
              style={{
                background: 'none',
                border: 'none',
                outline: 'none',
                color: '#fff',
                fontSize: 13,
                width: '100%',
                padding: '9px 0',
                fontFamily: 'Space Grotesk, sans-serif',
              }}
            />
          </div>
          <button type="submit" style={{
            background: 'rgba(0,212,255,0.14)',
            border: '1px solid rgba(0,212,255,0.4)',
            borderRadius: 10,
            padding: '0 14px',
            color: '#00D4FF',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            fontFamily: 'Space Grotesk, sans-serif',
          }}>
            Go
          </button>
        </form>
      </div>

      {/* Zoom controls */}
      <div style={{
        position: 'absolute',
        right: 14,
        bottom: 90,
        zIndex: 30,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}>
        {[{ label: '+', dir: -0.5 }, { label: '−', dir: 0.5 }].map(({ label, dir }) => (
          <button
            key={label}
            onClick={() => handleZoom(dir)}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: 'rgba(8,8,18,0.85)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(0,212,255,0.3)',
              color: '#00D4FF',
              cursor: 'pointer',
              fontSize: 18,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Last updated — bottom right */}
      <div style={{
        position: 'absolute',
        bottom: 70,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 30,
        display: 'flex',
        gap: 12,
        fontSize: 9,
        color: 'rgba(255,255,255,0.3)',
        fontFamily: 'Space Grotesk, sans-serif',
        letterSpacing: '0.06em',
        pointerEvents: 'none',
        whiteSpace: 'nowrap',
      }}>
        {quakeLastUpdated && (
          <span>⚡ Quakes: {minutesAgo(quakeLastUpdated)}</span>
        )}
        {satLastUpdated && (
          <span>🛰 Sats: {minutesAgo(satLastUpdated)}</span>
        )}
      </div>

      {/* Selected point popup */}
      {selectedPoint && (
        <div style={{
          position: 'absolute',
          bottom: 80,
          right: 16,
          maxWidth: 310,
          zIndex: 50,
          background: 'rgba(8,8,18,0.97)',
          backdropFilter: 'blur(20px)',
          border: `1px solid ${selectedPoint.color || '#00D4FF'}`,
          borderRadius: 12,
          padding: 16,
          boxShadow: `0 0 28px ${selectedPoint.color || '#00D4FF'}33`,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: selectedPoint.color || '#00D4FF',
              textTransform: 'uppercase',
              fontFamily: 'Space Grotesk, sans-serif',
            }}>
              {typeLabels[selectedPoint.type] || selectedPoint.type}
            </span>
            <button onClick={() => setSelectedPoint(null)} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'rgba(255,255,255,0.5)', padding: 2,
            }}>
              <X size={14} />
            </button>
          </div>

          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, lineHeight: 1.4, color: '#fff' }}>
            {selectedPoint.label}
          </div>

          {selectedPoint.mag && (
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 4 }}>
              Magnitude <strong style={{ color: '#FFD700' }}>{selectedPoint.mag}</strong> · Depth {selectedPoint.depth}km
            </div>
          )}
          {selectedPoint.type === 'satellite' && (
            <div style={{ fontSize: 12, color: SAT_COLOR, marginBottom: 4 }}>
              Altitude: {selectedPoint.altKm} km · Lat: {selectedPoint.lat?.toFixed(2)}° Lng: {selectedPoint.lng?.toFixed(2)}°
            </div>
          )}
          {selectedPoint.type === 'nuclear' && (
            <div style={{ fontSize: 12, color: '#FFD700', background: 'rgba(255,215,0,0.08)', borderRadius: 6, padding: '5px 10px', marginBottom: 4 }}>
              {selectedPoint.facilityType === 'military' ? 'Military Nuclear' : 'Commercial NPP'} · {selectedPoint.time}
            </div>
          )}
          {selectedPoint.type === 'bigfoot' && (
            <div style={{ fontSize: 12, color: BIGFOOT_COLOR, marginBottom: 4 }}>
              Evidence: {selectedPoint.evidence} · Credibility: {'★'.repeat(selectedPoint.credibility || 1)}
            </div>
          )}
          {selectedPoint.type === 'anomaly' && (
            <div style={{ fontSize: 11, color: selectedPoint.color, background: `${selectedPoint.color}15`, borderRadius: 6, padding: '4px 8px', marginBottom: 4 }}>
              Severity: {selectedPoint.severity?.toUpperCase()}
            </div>
          )}
          {selectedPoint.description && (
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 1.5, marginBottom: 4 }}>
              {selectedPoint.description.substring(0, 160)}{selectedPoint.description.length > 160 ? '...' : ''}
            </div>
          )}
          {selectedPoint.time && selectedPoint.type !== 'nuclear' && (
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 6 }}>
              {selectedPoint.time}
            </div>
          )}

          {/* Nearby events */}
          {selectedPoint.nearby?.length > 0 && (
            <div style={{ marginTop: 12, borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: 10 }}>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em', marginBottom: 7, textTransform: 'uppercase' }}>
                Nearby (1200 km radius)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {selectedPoint.nearby.map((e, i) => (
                  <div
                    key={i}
                    onClick={() => setSelectedPoint({ ...e, nearby: findNearby(e.lat, e.lng) })}
                    style={{
                      fontSize: 11, color: 'rgba(255,255,255,0.65)', cursor: 'pointer',
                      padding: '4px 8px', borderRadius: 6,
                      background: `${e.color}10`, border: `1px solid ${e.color}20`,
                      display: 'flex', alignItems: 'center', gap: 6,
                    }}
                    onMouseEnter={ev => ev.currentTarget.style.background = `${e.color}22`}
                    onMouseLeave={ev => ev.currentTarget.style.background = `${e.color}10`}
                  >
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: e.color, flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Live satellite count indicator */}
      {satPoints.length > 0 && layers?.satellites && (
        <div style={{
          position: 'absolute',
          top: 56,
          right: 14,
          zIndex: 30,
          background: 'rgba(8,8,18,0.8)',
          backdropFilter: 'blur(10px)',
          border: `1px solid ${SAT_COLOR}44`,
          borderRadius: 8,
          padding: '5px 10px',
          fontSize: 10,
          color: SAT_COLOR,
          fontFamily: 'Space Grotesk, sans-serif',
          letterSpacing: '0.06em',
          pointerEvents: 'none',
        }}>
          🛰 {satPoints.length} SAT LIVE
        </div>
      )}
    </div>
  )
}
