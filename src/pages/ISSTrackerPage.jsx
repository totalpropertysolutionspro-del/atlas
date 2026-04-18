import { useEffect, useRef, useState, Suspense, lazy } from 'react'
import { Satellite, MapPin, RefreshCw, AlertTriangle, Eye } from 'lucide-react'
import HudPanel from '../components/hud/HudPanel'
import ErrorBoundary from '../components/hud/ErrorBoundary'
import { fetchISSNow, fetchISSTLE, buildOrbitPath, predictPasses } from '../utils/iss'

const GlobeGL = lazy(() => import('react-globe.gl'))

export default function ISSTrackerPage() {
  const [pos, setPos] = useState(null)
  const [err, setErr] = useState(null)
  const [orbit, setOrbit] = useState([])
  const [tle, setTle] = useState(null)
  const [observer, setObserver] = useState(null)
  const [geoErr, setGeoErr] = useState(null)
  const [passes, setPasses] = useState([])
  const globeRef = useRef(null)
  const [size, setSize] = useState({ w: 600, h: 520 })
  const containerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current) return
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect
      setSize({ w: Math.floor(width), h: Math.max(320, Math.floor(height)) })
    })
    ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  const refreshNow = () => {
    fetchISSNow().then(setPos).catch(e => setErr(String(e.message || e)))
  }

  useEffect(() => {
    refreshNow()
    const t = setInterval(refreshNow, 5000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    fetchISSTLE().then(t => {
      setTle(t)
      setOrbit(buildOrbitPath(t.satrec, new Date(), 92))
    }).catch(e => setErr(String(e.message || e)))
  }, [])

  useEffect(() => {
    if (!tle) return
    const iv = setInterval(() => setOrbit(buildOrbitPath(tle.satrec, new Date(), 92)), 60_000)
    return () => clearInterval(iv)
  }, [tle])

  useEffect(() => {
    if (tle && observer) {
      setPasses(predictPasses(tle.satrec, observer, Date.now(), 48, 10))
    }
  }, [tle, observer])

  const locate = () => {
    if (!navigator.geolocation) { setGeoErr('Geolocation unavailable'); return }
    navigator.geolocation.getCurrentPosition(
      p => setObserver({ lat: p.coords.latitude, lng: p.coords.longitude, altKm: (p.coords.altitude || 0) / 1000 }),
      e => setGeoErr(e.message || 'Denied'),
      { timeout: 8000 }
    )
  }

  const issPoint = pos ? [{
    lat: pos.lat, lng: pos.lng, size: 0.9, color: '#00e5ff',
    label: `ISS · alt ${pos.altKm?.toFixed(0)} km · ${pos.velocityKmh?.toFixed(0)} km/h`,
    altitude: Math.min(0.6, (pos.altKm || 400) / 6371),
  }] : []

  const arcData = orbit.length > 1 ? orbit.map((p, i) => {
    const n = orbit[i + 1]
    return n ? { start: p, end: n } : null
  }).filter(Boolean) : []

  return (
    <ErrorBoundary label="ISS TRACKER">
      <div className="hud-bg hud-grid" style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(320px, 420px)', gap: 14, padding: 14, overflow: 'hidden' }}>

        <HudPanel
          title="ISS / ORBITAL OVERVIEW"
          actions={<span className="hud-chip"><span className="hud-dot" />LIVE · 5s</span>}
          bodyStyle={{ padding: 0, height: 'calc(100% - 40px)' }}
          style={{ display: 'flex', flexDirection: 'column' }}
        >
          <div ref={containerRef} style={{ position: 'relative', flex: 1, minHeight: 320 }}>
            <Suspense fallback={<div className="hud-readout-sub" style={{ padding: 20 }}>LOADING GLOBE…</div>}>
              <GlobeGL
                ref={globeRef}
                width={size.w}
                height={size.h}
                globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
                atmosphereColor="#00e5ff"
                atmosphereAltitude={0.18}
                pointsData={issPoint}
                pointAltitude="altitude"
                pointColor="color"
                pointRadius="size"
                pointLabel={p => `<div style="background:#031019;border:1px solid #00e5ff;padding:6px 10px;font:600 11px var(--hud-font-mono);color:#d6f4ff">${p.label}</div>`}
                pathsData={orbit.length > 1 ? [orbit] : []}
                pathPoints={(path) => path}
                pathPointLat={(p) => p[0]}
                pathPointLng={(p) => p[1]}
                pathPointAlt={(p) => p[2]}
                pathColor={() => ['rgba(0,229,255,0.1)', 'rgba(0,229,255,0.85)', 'rgba(0,229,255,0.1)']}
                pathStroke={1.2}
                pathDashLength={0.01}
                pathDashGap={0}
                pathTransitionDuration={0}
              />
            </Suspense>
            <div style={{ position: 'absolute', bottom: 8, left: 10, right: 10, display: 'flex', gap: 8, justifyContent: 'space-between', fontFamily: 'var(--hud-font-mono)', fontSize: 10, color: 'var(--hud-text-dim)' }}>
              <span>ORBIT TRACE · ±46 MIN</span>
              {pos && <span>{pos.lat.toFixed(2)}°, {pos.lng.toFixed(2)}° · {pos.altKm?.toFixed(0)} km · {pos.velocityKmh?.toFixed(0)} km/h</span>}
            </div>
          </div>
        </HudPanel>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
          <HudPanel title="TELEMETRY" actions={<button className="hud-btn" onClick={refreshNow}><RefreshCw size={11} /></button>}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Stat label="LAT" value={pos ? pos.lat.toFixed(3) : '—'} unit="°" />
              <Stat label="LNG" value={pos ? pos.lng.toFixed(3) : '—'} unit="°" />
              <Stat label="ALT" value={pos ? pos.altKm.toFixed(0) : '—'} unit="km" />
              <Stat label="VEL" value={pos ? pos.velocityKmh.toFixed(0) : '—'} unit="km/h" />
              <Stat label="VIS" value={pos ? (pos.visibility || '—').toUpperCase() : '—'} />
              <Stat label="OBS" value={pos ? new Date(pos.timestamp).toISOString().slice(11, 19) : '—'} unit="UTC" />
            </div>
            {err && <div className="hud-chip hud-chip--amber" style={{ marginTop: 10 }}><AlertTriangle size={10} /> FEED ERROR</div>}
          </HudPanel>

          <HudPanel title="PASS PREDICTIONS" hot={!!observer} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }} bodyStyle={{ padding: 12, overflow: 'hidden', display: 'flex', flexDirection: 'column', flex: 1 }}>
            {!observer && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="hud-readout-sub">REQUIRES GEOLOCATION FOR OBSERVER POSITION.</div>
                <button className="hud-btn" onClick={locate}><MapPin size={11} /> USE MY LOCATION</button>
                {geoErr && <div className="hud-chip hud-chip--amber"><AlertTriangle size={10} /> {geoErr}</div>}
              </div>
            )}
            {observer && (
              <>
                <div className="hud-readout-sub" style={{ marginBottom: 8 }}>
                  OBSERVER {observer.lat.toFixed(2)}°, {observer.lng.toFixed(2)}° · NEXT 48 H
                </div>
                <div className="hud-scroll" style={{ flex: 1, minHeight: 0 }}>
                  {passes.length === 0 && (
                    <div className="hud-readout-sub" style={{ opacity: 0.6 }}>NO PASSES ABOVE 10° IN WINDOW.</div>
                  )}
                  {passes.map((p, i) => (
                    <div key={i} style={{ borderLeft: '2px solid var(--hud-cyan)', paddingLeft: 10, marginBottom: 8 }}>
                      <div className="hud-eyebrow"><Eye size={10} style={{ display:'inline', marginRight: 4 }} /> PASS {i + 1}</div>
                      <div className="hud-mono" style={{ fontSize: 11, color: 'var(--hud-text)', marginTop: 3 }}>
                        {p.start.toISOString().slice(0, 16).replace('T', ' ')}Z — {p.end.toISOString().slice(11, 16)}Z
                      </div>
                      <div className="hud-readout-sub" style={{ fontSize: 9 }}>
                        PEAK {p.peakEl.toFixed(0)}° AT {p.peakAt.toISOString().slice(11, 16)}Z
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </HudPanel>
        </div>
      </div>
    </ErrorBoundary>
  )
}

function Stat({ label, value, unit }) {
  return (
    <div>
      <div className="hud-label">{label}</div>
      <div className="hud-readout">{value}{unit && <span className="hud-readout-sub" style={{ marginLeft: 4 }}>{unit}</span>}</div>
    </div>
  )
}
