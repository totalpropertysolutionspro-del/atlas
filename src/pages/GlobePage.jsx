import { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react'
import { Search, Plus, Minus, X, Satellite, Compass } from 'lucide-react'
import * as satLib from 'satellite.js'
import { fetchFeed } from '../utils/fetchRSS'
import { fetchISSNow, fetchISSTLE, buildOrbitPath } from '../utils/iss'
import { fetchKpIndex, kpSeverity } from '../utils/spaceWeather'
import { NUCLEAR_FACILITIES } from '../data/nuclearFacilities'
import { BIGFOOT_SIGHTINGS } from '../data/bigfootSightings'
import IntelTicker from '../components/hud/IntelTicker'
import HudPanel from '../components/hud/HudPanel'

const GlobeGL = lazy(() => import('react-globe.gl'))

// --- Color constants (Stark HUD palette) ---
const QUAKE_COLOR   = '#ff3b6b'
const UAP_COLOR     = '#36f5b1'
const NUCLEAR_COLOR = '#ffb86b'
const BIGFOOT_COLOR = '#a0522d'
const TSUNAMI_COLOR = '#ffd27a'
const SAT_COLOR     = '#9ad7ff'
const ISS_COLOR     = '#00e5ff'
const ANOMALY_COLOR = '#ff3b6b'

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
        lat, lng, label: name,
        type: 'satellite',
        color: SAT_COLOR,
        size: 0.09,
        altitude: Math.min(0.6, altKm / 6371),
        altKm: Math.round(altKm),
      })
    } catch (_) {}
  }
  return pts
}

const typeLabels = {
  quake:     'EARTHQUAKE',
  uap:       'UAP SIGHTING',
  tsunami:   'TSUNAMI WARNING',
  nuclear:   'NUCLEAR FACILITY',
  bigfoot:   'BIGFOOT SIGHTING',
  satellite: 'SATELLITE',
  iss:       'ISS / STATION',
  anomaly:   'ANOMALY',
  area:      'AREA',
}

export default function GlobePage({ focusEvent, onClearFocus, anomalyMarkers = [], layers, onToggleLayer }) {
  const globeRef = useRef(null)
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
  const [iss, setIss] = useState(null)
  const [issOrbit, setIssOrbit] = useState([])
  const [kp, setKp] = useState(null)
  const [quakeLastUpdated, setQuakeLastUpdated] = useState(null)

  // --- Globe size tracks window ---
  useEffect(() => {
    const update = () => setGlobeSize({ w: window.innerWidth, h: window.innerHeight })
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // --- Earthquakes ---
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
    const interval = setInterval(fetchQuakes, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchQuakes])

  // --- UAP data ---
  useEffect(() => {
    import('../data/uapSightings.js').then(m => {
      const pts = m.UAP_SIGHTINGS.map(s => ({
        id: `uap-${s.id}`, lat: s.lat, lng: s.lng,
        label: `UAP · ${s.location} · ${s.date}`,
        type: 'uap', description: s.description, time: s.date,
        color: UAP_COLOR, size: 0.3, altitude: 0.005,
      }))
      setUapPoints(pts)
    }).catch(() => {})
  }, [])

  // --- Nuclear ---
  useEffect(() => {
    const pts = NUCLEAR_FACILITIES.map(f => ({
      id: f.id, lat: f.lat, lng: f.lng,
      label: `${f.type === 'military' ? 'MIL · ' : 'NPP · '}${f.name} (${f.state})`,
      type: 'nuclear',
      description: f.note || (f.type === 'power_plant' ? 'Commercial nuclear power plant' : 'Military nuclear facility'),
      time: `Status: ${f.status}`,
      color: NUCLEAR_COLOR,
      size: f.type === 'military' ? 0.45 : 0.3,
      altitude: 0.005,
      facilityType: f.type, status: f.status,
    }))
    setNuclearPoints(pts)
  }, [])

  // --- Bigfoot ---
  useEffect(() => {
    const pts = BIGFOOT_SIGHTINGS.map(s => ({
      id: s.id, lat: s.lat, lng: s.lng,
      label: `BIGFOOT · ${s.location} · ${s.date}`,
      type: 'bigfoot', description: s.description, time: s.date,
      color: BIGFOOT_COLOR, size: Math.max(0.22, s.credibility * 0.08), altitude: 0.005,
      evidence: s.evidence, credibility: s.credibility,
    }))
    setBigfootPoints(pts)
  }, [])

  // --- Tsunami ---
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
            pts.push({ id: `tsunami-${i}`, lat, lng, label: item.title || 'Tsunami Warning', type: 'tsunami',
              description: (item.description || '').replace(/<[^>]+>/g, '').slice(0, 200),
              time: item.pubDate || '', color: TSUNAMI_COLOR, size: 0.6, altitude: 0.01 })
          }
        })
        setTsunamiPoints(pts)
      })
      .catch(() => setTsunamiPoints([]))
    return () => { cancelled = true }
  }, [layers?.tsunami])

  // --- Visible satellites (CelesTrak TLE) ---
  const fetchSatellites = useCallback(() => {
    fetch('https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=TLE')
      .then(r => r.text())
      .then(text => setSatRecs(parseTLE(text)))
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetchSatellites()
    const interval = setInterval(fetchSatellites, 15 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchSatellites])

  useEffect(() => {
    if (satRecs.length === 0) return
    const update = () => setSatPoints(propagateSats(satRecs))
    update()
    const interval = setInterval(update, 10_000)
    return () => clearInterval(interval)
  }, [satRecs])

  // --- ISS live position ---
  useEffect(() => {
    let cancel = false
    const pull = () => fetchISSNow().then(p => { if (!cancel) setIss(p) }).catch(() => {})
    pull()
    const iv = setInterval(pull, 5000)
    return () => { cancel = true; clearInterval(iv) }
  }, [])

  // --- ISS orbit trail (computed from TLE) ---
  useEffect(() => {
    let cancel = false
    fetchISSTLE().then(t => {
      if (cancel) return
      setIssOrbit(buildOrbitPath(t.satrec, new Date(), 92))
      const iv = setInterval(() => {
        if (!cancel) setIssOrbit(buildOrbitPath(t.satrec, new Date(), 92))
      }, 60_000)
      return () => clearInterval(iv)
    }).catch(() => {})
    return () => { cancel = true }
  }, [])

  // --- Kp index for HUD chip ---
  useEffect(() => {
    fetchKpIndex()
      .then(d => setKp(d[d.length - 1]?.kp ?? null))
      .catch(() => {})
    const iv = setInterval(() => fetchKpIndex().then(d => setKp(d[d.length - 1]?.kp ?? null)).catch(() => {}), 15 * 60 * 1000)
    return () => clearInterval(iv)
  }, [])

  // --- Anomaly markers ---
  const anomalyPoints = anomalyMarkers
    .filter(a => a.location)
    .map(a => ({
      id: `anomaly-${a.id}`,
      lat: a.location.lat, lng: a.location.lng,
      label: `ANOMALY · ${a.title}`,
      type: 'anomaly',
      description: a.description,
      time: new Date(a.timestamp).toLocaleString(),
      color: a.severity === 'critical' ? '#ff3b6b' : a.severity === 'high' ? '#ffb86b' : a.severity === 'medium' ? '#ffd27a' : '#00e5ff',
      size: a.severity === 'critical' ? 0.8 : a.severity === 'high' ? 0.6 : 0.45,
      altitude: 0.01,
      severity: a.severity,
    }))

  // --- Compose active points ---
  const issPoint = iss ? [{
    id: 'iss-live', lat: iss.lat, lng: iss.lng,
    label: `ISS · alt ${iss.altKm?.toFixed(0)} km · ${iss.velocityKmh?.toFixed(0)} km/h`,
    type: 'iss', color: ISS_COLOR, size: 0.55,
    altitude: Math.min(0.5, (iss.altKm || 400) / 6371),
    altKm: Math.round(iss.altKm), velKmh: Math.round(iss.velocityKmh),
  }] : []

  const allPoints = [
    ...(layers?.earthquakes ? earthquakes : []),
    ...(layers?.uap         ? uapPoints   : []),
    ...(layers?.nuclear     ? nuclearPoints : []),
    ...(layers?.bigfoot     ? bigfootPoints : []),
    ...(layers?.tsunami     ? tsunamiPoints : []),
    ...(layers?.satellites  ? satPoints   : []),
    ...issPoint,
    ...anomalyPoints,
  ]

  // --- Haversine: find nearby events ---
  const findNearby = useCallback((lat, lng, radiusKm = 1200) => {
    const R = 6371
    return allPoints.filter(p => {
      if (p.type === 'satellite' || p.type === 'iss') return false
      const dLat = (p.lat - lat) * Math.PI / 180
      const dLng = (p.lng - lng) * Math.PI / 180
      const a = Math.sin(dLat/2)**2 + Math.cos(lat*Math.PI/180)*Math.cos(p.lat*Math.PI/180)*Math.sin(dLng/2)**2
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) <= radiusKm
    }).slice(0, 6)
  }, [allPoints])

  // --- Focus from other pages ---
  useEffect(() => {
    if (focusEvent && globeRef.current && ready) {
      globeRef.current.pointOfView({ lat: focusEvent.lat, lng: focusEvent.lng, altitude: 1.2 }, 1200)
      setSelectedPoint(focusEvent)
      onClearFocus?.()
    }
  }, [focusEvent, ready, onClearFocus])

  const handleZoom = (dir) => {
    if (!globeRef.current) return
    const pov = globeRef.current.pointOfView()
    globeRef.current.pointOfView({ ...pov, altitude: Math.max(0.25, Math.min(6, pov.altitude + dir * 0.5)) }, 350)
  }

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

  const pointLabel = (p) => `<div style="
    background:rgba(3,5,9,0.96);
    border:1px solid ${p.color};
    border-radius:4px;
    padding:8px 12px;
    font-family:'JetBrains Mono',monospace;
    color:#d6f4ff;
    font-size:11px;
    max-width:240px;
    pointer-events:none;
  ">
    <div style="font-weight:700;color:${p.color};margin-bottom:3px;font-size:9px;letter-spacing:0.22em;text-transform:uppercase">${typeLabels[p.type] || p.type}</div>
    <div>${p.label}</div>
    ${p.mag ? `<div style="margin-top:3px;color:#7fa7b8">M${p.mag} · ${p.depth}km deep</div>` : ''}
    ${p.type === 'satellite' ? `<div style="margin-top:3px;color:${SAT_COLOR}">Alt: ${p.altKm} km</div>` : ''}
    ${p.type === 'iss' ? `<div style="margin-top:3px;color:${ISS_COLOR}">ISS · alt ${p.altKm} km · ${p.velKmh} km/h</div>` : ''}
  </div>`

  const sev = kp != null ? kpSeverity(kp) : null
  const pointsCount = allPoints.length
  const onlineQuakes = earthquakes.length > 0
  const onlineIss = !!iss
  const onlineSats = satPoints.length > 0

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'var(--hud-bg)', overflow: 'hidden', zIndex: 1 }} className="hud-scanlines">
      {/* 3D Globe */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {globeSize.w > 0 && (
          <Suspense fallback={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--hud-cyan)', fontFamily: 'var(--hud-font-mono)' }}>
              INITIALISING SPHERE…
            </div>
          }>
            <GlobeGL
              ref={globeRef}
              width={globeSize.w}
              height={globeSize.h}
              globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
              bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
              backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
              atmosphereColor="#00e5ff"
              atmosphereAltitude={0.22}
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
                  setSelectedPoint({ lat, lng, label: `${nearby.length} event${nearby.length > 1 ? 's' : ''} nearby`, type: 'area', nearby, color: '#00e5ff' })
                } else {
                  setSelectedPoint(null)
                }
              }}
              onGlobeReady={() => setReady(true)}
              pathsData={issOrbit.length > 1 ? [issOrbit] : []}
              pathPoints={(path) => path}
              pathPointLat={(p) => p[0]}
              pathPointLng={(p) => p[1]}
              pathPointAlt={(p) => p[2]}
              pathColor={() => ['rgba(0,229,255,0.0)', 'rgba(0,229,255,0.6)', 'rgba(0,229,255,0.0)']}
              pathStroke={0.9}
              pathDashLength={0.02}
              pathDashGap={0.02}
              pathDashAnimateTime={-12000}
              enablePointerInteraction
            />
          </Suspense>
        )}
      </div>

      {/* Animated HUD rings centered on viewport */}
      <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div className="hud-ring hud-ring--dashed" style={{ width: 'min(82vh, 82vw)', height: 'min(82vh, 82vw)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
        <div className="hud-ring hud-ring--dashed-rev" style={{ width: 'min(68vh, 68vw)', height: 'min(68vh, 68vw)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
        <div className="hud-ring" style={{ width: 'min(94vh, 94vw)', height: 'min(94vh, 94vw)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', borderStyle: 'dotted', opacity: 0.15 }} />
        {/* Crosshair */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', width: 1, height: 18, transform: 'translate(-50%, -50%)', background: 'var(--hud-line-strong)' }} />
        <div style={{ position: 'absolute', top: '50%', left: '50%', width: 18, height: 1, transform: 'translate(-50%, -50%)', background: 'var(--hud-line-strong)' }} />
      </div>

      {/* Top-center search */}
      <div style={{
        position: 'absolute', top: 44, left: '50%', transform: 'translateX(-50%)',
        zIndex: 30, width: '90%', maxWidth: 420,
      }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', gap: 8,
            background: 'var(--hud-bg-panel-2)', backdropFilter: 'blur(14px)',
            border: '1px solid var(--hud-line)',
            borderRadius: 'var(--hud-radius)',
            padding: '0 12px',
          }}>
            <Search size={14} color="var(--hud-cyan)" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="QUERY · ANY LOCATION"
              style={{
                background: 'none', border: 'none', outline: 'none',
                color: 'var(--hud-text)', fontSize: 12,
                width: '100%', padding: '9px 0',
                fontFamily: 'var(--hud-font-mono)',
                letterSpacing: '0.1em',
              }}
            />
          </div>
          <button type="submit" className="hud-btn">GO</button>
        </form>
      </div>

      {/* Left telemetry rail */}
      <div style={{ position: 'absolute', top: 80, left: 14, zIndex: 30, width: 240, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <HudPanel title="TELEMETRY" bodyStyle={{ padding: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Metric label="QUAKES" value={earthquakes.length} color="var(--hud-red)" />
            <Metric label="UAP" value={uapPoints.length} color="var(--hud-green)" />
            <Metric label="SATS" value={satPoints.length} color={SAT_COLOR} />
            <Metric label="ISS KM" value={iss ? Math.round(iss.altKm) : '—'} color={ISS_COLOR} />
            <Metric label="NUKE" value={nuclearPoints.length} color="var(--hud-amber)" />
            <Metric label="PTS" value={pointsCount} color="var(--hud-cyan)" />
          </div>
        </HudPanel>
        {sev && (
          <HudPanel title="GEOMAGNETIC" bodyStyle={{ padding: 10 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <div className="hud-mono" style={{ fontSize: 26, color: sev.color }}>Kp {kp.toFixed(1)}</div>
              <div className="hud-chip" style={{ color: sev.color, borderColor: sev.color }}>{sev.label}</div>
            </div>
            <div className="hud-readout-sub" style={{ marginTop: 4 }}>NOAA · SWPC · LIVE</div>
          </HudPanel>
        )}
        {iss && (
          <HudPanel title="ISS LIVE" bodyStyle={{ padding: 10 }}>
            <div className="hud-mono" style={{ fontSize: 12, color: 'var(--hud-text)' }}>
              {iss.lat.toFixed(2)}°, {iss.lng.toFixed(2)}°
            </div>
            <div className="hud-readout-sub" style={{ marginTop: 4 }}>
              ALT {iss.altKm.toFixed(0)} km · VEL {iss.velocityKmh.toFixed(0)} km/h
            </div>
            <div className="hud-readout-sub" style={{ marginTop: 2, color: iss.visibility === 'daylight' ? 'var(--hud-amber)' : 'var(--hud-cyan)' }}>
              VIS · {(iss.visibility || '—').toUpperCase()}
            </div>
          </HudPanel>
        )}
      </div>

      {/* Right connection rail */}
      <div style={{ position: 'absolute', top: 80, right: 14, zIndex: 30, width: 210 }}>
        <HudPanel title="LINK STATUS" bodyStyle={{ padding: 10 }}>
          <Link label="USGS SEISMIC"    ok={onlineQuakes} />
          <Link label="WHERETHEISS"     ok={onlineIss} />
          <Link label="NOAA SWPC"       ok={kp != null} />
          <Link label="CELESTRAK"       ok={onlineSats} />
          <Link label="GDELT INTEL"     ok={true} soft />
          <Link label="NOMINATIM"       ok={true} soft />
        </HudPanel>
      </div>

      {/* Zoom controls */}
      <div style={{ position: 'absolute', right: 14, bottom: 130, zIndex: 30, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button className="hud-btn" onClick={() => handleZoom(-0.5)} style={{ width: 36, height: 36, padding: 0, justifyContent: 'center' }}><Plus size={14} /></button>
        <button className="hud-btn" onClick={() => handleZoom(0.5)}  style={{ width: 36, height: 36, padding: 0, justifyContent: 'center' }}><Minus size={14} /></button>
      </div>

      {/* Last updated readout */}
      {quakeLastUpdated && (
        <div style={{ position: 'absolute', bottom: 104, left: 14, zIndex: 30, pointerEvents: 'none' }}>
          <span className="hud-readout-sub" style={{ fontSize: 9 }}>
            SEISMIC · UPD {Math.floor((Date.now() - quakeLastUpdated.getTime()) / 60000)}m AGO
          </span>
        </div>
      )}

      {/* Selected point popup */}
      {selectedPoint && (
        <div style={{
          position: 'absolute', bottom: 114, right: 14,
          maxWidth: 320, zIndex: 50,
        }}>
          <HudPanel
            hot={selectedPoint.type === 'anomaly'}
            title={typeLabels[selectedPoint.type] || selectedPoint.type}
            actions={<button className="hud-btn" onClick={() => setSelectedPoint(null)} style={{ padding: 6 }}><X size={11} /></button>}
          >
            <div className="hud-mono" style={{ fontSize: 12, color: 'var(--hud-text)', marginBottom: 6 }}>
              {selectedPoint.label}
            </div>
            {selectedPoint.mag && (
              <div className="hud-readout-sub">MAG {selectedPoint.mag} · DEPTH {selectedPoint.depth}km</div>
            )}
            {selectedPoint.type === 'satellite' && (
              <div className="hud-readout-sub">ALT {selectedPoint.altKm} km · {selectedPoint.lat?.toFixed(2)}° {selectedPoint.lng?.toFixed(2)}°</div>
            )}
            {selectedPoint.type === 'iss' && (
              <div className="hud-readout-sub">ALT {selectedPoint.altKm} km · VEL {selectedPoint.velKmh} km/h</div>
            )}
            {selectedPoint.description && (
              <div className="hud-mono" style={{ fontSize: 11, color: 'var(--hud-text-dim)', lineHeight: 1.5, marginTop: 6 }}>
                {selectedPoint.description.substring(0, 160)}{selectedPoint.description.length > 160 ? '…' : ''}
              </div>
            )}
            {selectedPoint.time && (
              <div className="hud-readout-sub" style={{ marginTop: 6, fontSize: 9 }}>{selectedPoint.time}</div>
            )}
            {selectedPoint.nearby?.length > 0 && (
              <div style={{ marginTop: 10, borderTop: '1px solid var(--hud-line)', paddingTop: 8 }}>
                <div className="hud-label" style={{ marginBottom: 6 }}>NEARBY · 1200 KM</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {selectedPoint.nearby.map((e, i) => (
                    <div key={i}
                      onClick={() => setSelectedPoint({ ...e, nearby: findNearby(e.lat, e.lng) })}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        padding: '4px 6px', cursor: 'pointer',
                        border: `1px solid ${e.color}33`, background: `${e.color}0f`,
                      }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: e.color }} />
                      <span className="hud-mono" style={{ fontSize: 10, color: 'var(--hud-text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </HudPanel>
        </div>
      )}

      {/* Bottom news ticker — sits just above the nav */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 60, zIndex: 30 }}>
        <IntelTicker />
      </div>
    </div>
  )
}

function Metric({ label, value, color }) {
  return (
    <div>
      <div className="hud-label" style={{ fontSize: 9 }}>{label}</div>
      <div className="hud-mono" style={{ fontSize: 16, color: color || 'var(--hud-text)' }}>{value}</div>
    </div>
  )
}

function Link({ label, ok, soft = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '3px 0' }}>
      <span className={`hud-dot ${ok ? (soft ? 'hud-dot--cyan' : '') : 'hud-dot--dim'}`} />
      <span className="hud-mono" style={{ fontSize: 10, letterSpacing: '0.12em', color: ok ? 'var(--hud-text)' : 'var(--hud-text-dim)' }}>
        {label}
      </span>
      <span style={{ flex: 1 }} />
      <span className="hud-readout-sub" style={{ fontSize: 9, color: ok ? 'var(--hud-green)' : 'var(--hud-text-faint)' }}>
        {ok ? 'LIVE' : 'IDLE'}
      </span>
    </div>
  )
}
