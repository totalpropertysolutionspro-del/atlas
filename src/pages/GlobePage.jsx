import { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react'
import { Search, Plus, Minus, X, Zap, Eye, Cloud, Globe2 } from 'lucide-react'

const GlobeGL = lazy(() => import('react-globe.gl'))

const QUAKE_COLOR = '#FF3B3B'
const UAP_COLOR = '#39FF14'
const COSMIC_COLOR = '#00D4FF'
const WEATHER_COLOR = '#FFD700'

export default function GlobePage({ focusEvent, onClearFocus }) {
  const globeRef = useRef(null)
  const [earthquakes, setEarthquakes] = useState([])
  const [uapPoints, setUapPoints] = useState([])
  const [selectedPoint, setSelectedPoint] = useState(null)
  const [search, setSearch] = useState('')
  const [globeSize, setGlobeSize] = useState({ w: 0, h: 0 })
  const containerRef = useRef(null)
  const [ready, setReady] = useState(false)

  // Responsive size
  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setGlobeSize({
          w: containerRef.current.offsetWidth,
          h: containerRef.current.offsetHeight,
        })
      }
    }
    update()
    const ro = new ResizeObserver(update)
    if (containerRef.current) ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  // Fetch earthquakes
  useEffect(() => {
    fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson')
      .then(r => r.json())
      .then(data => {
        const pts = data.features.slice(0, 80).map(f => ({
          id: f.id,
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          label: `M${f.properties.mag} — ${f.properties.place}`,
          type: 'quake',
          mag: f.properties.mag,
          depth: f.geometry.coordinates[2],
          time: new Date(f.properties.time).toLocaleString(),
          color: QUAKE_COLOR,
          size: Math.max(0.4, f.properties.mag * 0.25),
        }))
        setEarthquakes(pts)
      })
      .catch(() => {})
  }, [])

  // UAP points from our dataset
  useEffect(() => {
    import('../data/uapSightings.js').then(m => {
      const pts = m.UAP_SIGHTINGS.slice(0, 30).map(s => ({
        id: `uap-${s.id}`,
        lat: s.lat,
        lng: s.lng,
        label: `${s.location} (${s.date})`,
        type: 'uap',
        description: s.description,
        time: s.date,
        color: UAP_COLOR,
        size: 0.4,
      }))
      setUapPoints(pts)
    })
  }, [])

  const allPoints = [...earthquakes, ...uapPoints]

  // Haversine — find nearby events within radiusKm
  const findNearby = (lat, lng, radiusKm = 1200) => {
    const R = 6371
    return allPoints.filter(p => {
      const dLat = (p.lat - lat) * Math.PI / 180
      const dLng = (p.lng - lng) * Math.PI / 180
      const a = Math.sin(dLat/2)**2 + Math.cos(lat*Math.PI/180)*Math.cos(p.lat*Math.PI/180)*Math.sin(dLng/2)**2
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) <= radiusKm
    }).slice(0, 6)
  }

  // Focus on event from other pages
  useEffect(() => {
    if (focusEvent && globeRef.current && ready) {
      globeRef.current.pointOfView({ lat: focusEvent.lat, lng: focusEvent.lng, altitude: 1.2 }, 1200)
      setSelectedPoint(focusEvent)
      onClearFocus?.()
    }
  }, [focusEvent, ready])

  const handleZoom = (dir) => {
    if (!globeRef.current) return
    const pov = globeRef.current.pointOfView()
    globeRef.current.pointOfView({ ...pov, altitude: Math.max(0.3, Math.min(5, pov.altitude + dir * 0.5)) }, 400)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (!search.trim() || !globeRef.current) return
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(search)}`)
      .then(r => r.json())
      .then(data => {
        if (data[0]) {
          globeRef.current.pointOfView({ lat: +data[0].lat, lng: +data[0].lon, altitude: 1.5 }, 1200)
        }
      })
      .catch(() => {})
  }

  const pointLabel = (p) => {
    return `<div style="
      background:rgba(10,10,20,0.95);
      border:1px solid ${p.color};
      border-radius:8px;
      padding:10px 14px;
      font-family:Inter,sans-serif;
      color:#fff;
      font-size:13px;
      max-width:260px;
      pointer-events:none;
    ">
      <div style="font-weight:600;color:${p.color};margin-bottom:4px">${p.type === 'quake' ? '🔴 EARTHQUAKE' : '🟢 UAP SIGHTING'}</div>
      <div>${p.label}</div>
      ${p.mag ? `<div style="margin-top:4px;font-size:12px;color:#94a3b8">Magnitude: ${p.mag} · Depth: ${p.depth}km</div>` : ''}
    </div>`
  }

  return (
    <div ref={containerRef} style={{ position: 'relative', flex: 1, height: '100%', overflow: 'hidden', background: 'transparent' }}>

      {/* Search bar */}
      <div style={{
        position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)',
        zIndex: 20, width: '90%', maxWidth: 400,
      }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', gap: 8,
            background: 'rgba(10,10,20,0.9)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(0,212,255,0.3)', borderRadius: 10,
            padding: '0 12px',
          }}>
            <Search size={15} color="#00D4FF" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search any location..."
              style={{
                background: 'none', border: 'none', outline: 'none',
                color: '#fff', fontSize: 14, width: '100%', padding: '10px 0',
              }}
            />
          </div>
          <button type="submit" style={{
            background: 'rgba(0,212,255,0.15)', border: '1px solid rgba(0,212,255,0.4)',
            borderRadius: 10, padding: '0 16px', color: '#00D4FF', cursor: 'pointer',
            fontSize: 13, fontWeight: 600,
          }}>Go</button>
        </form>
      </div>

      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 80, left: 16, zIndex: 20,
        background: 'rgba(10,10,20,0.85)', backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10,
        padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 6,
      }}>
        {[
          { color: QUAKE_COLOR, label: 'Earthquakes', count: earthquakes.length },
          { color: UAP_COLOR, label: 'UAP Sightings', count: uapPoints.length },
        ].map(({ color, label, count }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            <div style={{
              width: 10, height: 10, borderRadius: '50%',
              background: color, boxShadow: `0 0 8px ${color}`,
            }} />
            <span style={{ color: 'rgba(255,255,255,0.7)' }}>{label}</span>
            <span style={{ color, fontSize: 11, fontWeight: 600 }}>{count}</span>
          </div>
        ))}
      </div>

      {/* Zoom controls */}
      <div style={{
        position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)',
        zIndex: 20, display: 'flex', flexDirection: 'column', gap: 8,
      }}>
        {[{ icon: Plus, dir: -0.5 }, { icon: Minus, dir: 0.5 }].map(({ icon: Icon, dir }) => (
          <button
            key={dir}
            onClick={() => handleZoom(dir)}
            style={{
              width: 36, height: 36, borderRadius: 8,
              background: 'rgba(10,10,20,0.9)', backdropFilter: 'blur(12px)',
              border: '1px solid rgba(0,212,255,0.3)',
              color: '#00D4FF', cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}
          ><Icon size={16} /></button>
        ))}
      </div>

      {/* Globe */}
      {globeSize.w > 0 && (
        <Suspense fallback={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#00D4FF', fontSize: 14 }}>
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
            atmosphereColor="#00D4FF"
            atmosphereAltitude={0.18}
            pointsData={allPoints}
            pointLat="lat"
            pointLng="lng"
            pointColor="color"
            pointRadius="size"
            pointAltitude={0.01}
            pointLabel={pointLabel}
            onPointClick={(point) => setSelectedPoint({ ...point, nearby: findNearby(point.lat, point.lng) })}
            onGlobeClick={({ lat, lng }) => {
              const nearby = findNearby(lat, lng)
              if (nearby.length > 0) {
                setSelectedPoint({ lat, lng, label: `${nearby.length} event${nearby.length > 1 ? 's' : ''} nearby`, type: 'area', nearby, color: '#00D4FF' })
              }
            }}
            onGlobeReady={() => setReady(true)}
            enablePointerInteraction={true}
          />
        </Suspense>
      )}

      {/* Selected point popup */}
      {selectedPoint && (
        <div style={{
          position: 'absolute', bottom: 80, right: 16,
          maxWidth: 320, zIndex: 30,
          background: 'rgba(10,10,20,0.97)',
          backdropFilter: 'blur(16px)',
          border: `1px solid ${selectedPoint.color || '#00D4FF'}`,
          borderRadius: 12, padding: 16,
          boxShadow: `0 0 32px ${selectedPoint.color || '#00D4FF'}33`,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.1em',
              color: selectedPoint.color || '#00D4FF',
              textTransform: 'uppercase',
            }}>
              {selectedPoint.type === 'quake' ? '🔴 Earthquake' : '🟢 UAP Sighting'}
            </span>
            <button onClick={() => setSelectedPoint(null)} style={{
              background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', padding: 2,
            }}>
              <X size={14} />
            </button>
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6, lineHeight: 1.4 }}>
            {selectedPoint.label}
          </div>
          {selectedPoint.mag && (
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 4 }}>
              Magnitude <strong style={{ color: '#FFD700' }}>{selectedPoint.mag}</strong> · Depth {selectedPoint.depth}km
            </div>
          )}
          {selectedPoint.description && (
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 1.5 }}>
              {selectedPoint.description.substring(0, 160)}...
            </div>
          )}
          {selectedPoint.time && (
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 8 }}>
              {selectedPoint.time}
            </div>
          )}
          {/* Nearby events */}
          {selectedPoint.nearby && selectedPoint.nearby.length > 0 && (
            <div style={{ marginTop: 12, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 10 }}>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em', marginBottom: 8 }}>
                NEARBY EVENTS (1200 km radius)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {selectedPoint.nearby.map((e, i) => (
                  <div
                    key={i}
                    onClick={() => setSelectedPoint({ ...e, nearby: findNearby(e.lat, e.lng) })}
                    style={{
                      fontSize: 11, color: 'rgba(255,255,255,0.65)', cursor: 'pointer',
                      padding: '4px 8px', borderRadius: 6, background: `${e.color}10`,
                      border: `1px solid ${e.color}20`,
                      display: 'flex', alignItems: 'center', gap: 6,
                    }}
                    onMouseEnter={ev => ev.currentTarget.style.background = `${e.color}20`}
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
    </div>
  )
}
