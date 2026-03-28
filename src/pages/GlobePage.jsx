import { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react'
import { Search, Plus, Minus, X, Zap, Eye, Cloud, Globe2, Ship, Plane, Radio, Satellite, Atom, Footprints, AlertTriangle } from 'lucide-react'
import { fetchFeed } from '../utils/fetchRSS'
import { NUCLEAR_FACILITIES } from '../data/nuclearFacilities'
import { BIGFOOT_SIGHTINGS } from '../data/bigfootSightings'

const GlobeGL = lazy(() => import('react-globe.gl'))

const QUAKE_COLOR = '#FF3B3B'
const UAP_COLOR = '#39FF14'
const ISS_COLOR = '#00D4FF'
const FLIGHTS_COLOR = '#4488FF'
const SHIPS_COLOR = '#FF6B35'
const TSUNAMI_COLOR = '#FFD700'
const NUCLEAR_COLOR = '#FFD700'
const BIGFOOT_COLOR = '#A0522D'
const ANOMALY_COLOR = '#FF00FF'

const LAYER_CONFIG = [
  { key: 'earthquakes', label: 'Earthquakes',        color: QUAKE_COLOR,   icon: Zap,          defaultOn: true },
  { key: 'uap',         label: 'UAP Sightings',      color: UAP_COLOR,     icon: Eye,          defaultOn: true },
  { key: 'nuclear',     label: 'Nuclear Facilities',  color: NUCLEAR_COLOR, icon: Atom,         defaultOn: false },
  { key: 'bigfoot',     label: 'Bigfoot Sightings',   color: BIGFOOT_COLOR, icon: Footprints,   defaultOn: false },
  { key: 'iss',         label: 'ISS Position',        color: ISS_COLOR,     icon: Satellite,    defaultOn: false },
  { key: 'flights',     label: 'Flights',             color: FLIGHTS_COLOR, icon: Plane,        defaultOn: false, external: 'https://globe.adsbexchange.com/' },
  { key: 'ships',       label: 'Ships',               color: SHIPS_COLOR,   icon: Ship,         defaultOn: false, external: 'https://www.marinetraffic.com/en/ais/home/' },
  { key: 'tsunami',     label: 'Tsunami Warnings',    color: TSUNAMI_COLOR, icon: Radio,        defaultOn: false },
]

// CSS keyframes for ISS pulse — injected once
const PULSE_STYLE_ID = 'iss-pulse-style'
if (typeof document !== 'undefined' && !document.getElementById(PULSE_STYLE_ID)) {
  const style = document.createElement('style')
  style.id = PULSE_STYLE_ID
  style.textContent = `
    @keyframes issPulse {
      0% { box-shadow: 0 0 4px #00D4FF, 0 0 8px #00D4FF; transform: scale(1); }
      50% { box-shadow: 0 0 16px #00D4FF, 0 0 32px #00D4FF; transform: scale(1.3); }
      100% { box-shadow: 0 0 4px #00D4FF, 0 0 8px #00D4FF; transform: scale(1); }
    }
  `
  document.head.appendChild(style)
}

export default function GlobePage({ focusEvent, onClearFocus, anomalyMarkers = [] }) {
  const globeRef = useRef(null)
  const [earthquakes, setEarthquakes] = useState([])
  const [uapPoints, setUapPoints] = useState([])
  const [issPoint, setIssPoint] = useState(null)
  const [tsunamiPoints, setTsunamiPoints] = useState([])
  const [nuclearPoints, setNuclearPoints] = useState([])
  const [bigfootPoints, setBigfootPoints] = useState([])
  const [selectedPoint, setSelectedPoint] = useState(null)
  const [search, setSearch] = useState('')
  const [globeSize, setGlobeSize] = useState({ w: 0, h: 0 })
  const containerRef = useRef(null)
  const [ready, setReady] = useState(false)

  // Layer toggle state
  const [layers, setLayers] = useState(() => {
    const initial = {}
    LAYER_CONFIG.forEach(l => { initial[l.key] = l.defaultOn })
    return initial
  })

  const toggleLayer = (key) => {
    const cfg = LAYER_CONFIG.find(l => l.key === key)
    if (cfg?.external) {
      window.open(cfg.external, '_blank', 'noopener')
      return
    }
    setLayers(prev => ({ ...prev, [key]: !prev[key] }))
  }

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
      const pts = m.UAP_SIGHTINGS.map(s => ({
        id: `uap-${s.id}`,
        lat: s.lat,
        lng: s.lng,
        label: `UAP: ${s.location} (${s.date})`,
        type: 'uap',
        description: s.description,
        time: s.date,
        color: UAP_COLOR,
        size: 0.4,
      }))
      setUapPoints(pts)
    })
  }, [])

  // Nuclear facilities
  useEffect(() => {
    const pts = NUCLEAR_FACILITIES.map(f => ({
      id: f.id,
      lat: f.lat,
      lng: f.lng,
      label: `${f.type === 'military' ? '⚛ MILITARY: ' : '⚡ NPP: '}${f.name} (${f.state})`,
      type: 'nuclear',
      description: f.note || (f.type === 'power_plant' ? 'Commercial nuclear power plant' : 'Military nuclear facility'),
      time: `Status: ${f.status}`,
      color: NUCLEAR_COLOR,
      size: f.type === 'military' ? 0.55 : 0.4,
      facilityType: f.type,
      status: f.status,
    }))
    setNuclearPoints(pts)
  }, [])

  // Bigfoot sightings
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
      size: Math.max(0.25, s.credibility * 0.1),
      evidence: s.evidence,
      credibility: s.credibility,
    }))
    setBigfootPoints(pts)
  }, [])

  // ISS real-time position — poll every 10s when layer is on
  useEffect(() => {
    if (!layers.iss) {
      setIssPoint(null)
      return
    }
    let cancelled = false
    const fetchISS = () => {
      fetch('http://api.open-notify.org/iss-now.json')
        .then(r => r.json())
        .then(data => {
          if (cancelled) return
          if (data.message === 'success') {
            setIssPoint({
              id: 'iss-live',
              lat: parseFloat(data.iss_position.latitude),
              lng: parseFloat(data.iss_position.longitude),
              label: 'ISS (Live Position)',
              type: 'iss',
              time: new Date().toLocaleTimeString(),
              color: ISS_COLOR,
              size: 1.2,
            })
          }
        })
        .catch(() => {})
    }
    fetchISS()
    const interval = setInterval(fetchISS, 10000)
    return () => { cancelled = true; clearInterval(interval) }
  }, [layers.iss])

  // Tsunami warnings — fetch when layer is on
  useEffect(() => {
    if (!layers.tsunami) {
      setTsunamiPoints([])
      return
    }
    let cancelled = false
    fetchFeed('https://www.tsunami.gov/events/xml/PAAQAtom.xml')
      .then(items => {
        if (cancelled) return
        const pts = []
        items.forEach((item, i) => {
          // Try to extract lat/lng from description or title
          // NOAA entries often contain coordinates in the description
          const text = `${item.title} ${item.description}`
          // Match patterns like "19.2N 155.6W" or "lat: 19.2, lng: -155.6" or decimal coords
          const coordPatterns = [
            /(-?\d+\.?\d*)\s*[°]?\s*([NS])[,\s]+(-?\d+\.?\d*)\s*[°]?\s*([EW])/i,
            /lat[:\s]+(-?\d+\.?\d*)[,\s]+l(?:on|ng)[:\s]+(-?\d+\.?\d*)/i,
            /(\d+\.?\d*)\s*([NS])\s+(\d+\.?\d*)\s*([EW])/i,
          ]
          let lat = null, lng = null
          for (const pattern of coordPatterns) {
            const match = text.match(pattern)
            if (match) {
              if (match[2] && /[NS]/i.test(match[2])) {
                lat = parseFloat(match[1]) * (match[2].toUpperCase() === 'S' ? -1 : 1)
                lng = parseFloat(match[3]) * (match[4].toUpperCase() === 'W' ? -1 : 1)
              } else {
                lat = parseFloat(match[1])
                lng = parseFloat(match[2])
              }
              break
            }
          }
          // Fallback: try to find any two decimal numbers that look like coords
          if (lat === null) {
            const nums = text.match(/-?\d+\.\d+/g)
            if (nums && nums.length >= 2) {
              const a = parseFloat(nums[0]), b = parseFloat(nums[1])
              if (Math.abs(a) <= 90 && Math.abs(b) <= 180) {
                lat = a
                lng = b
              }
            }
          }
          if (lat !== null && lng !== null) {
            pts.push({
              id: `tsunami-${i}`,
              lat,
              lng,
              label: item.title || 'Tsunami Warning',
              type: 'tsunami',
              description: (item.description || '').replace(/<[^>]+>/g, '').slice(0, 200),
              time: item.pubDate || '',
              color: TSUNAMI_COLOR,
              size: 0.8,
            })
          }
        })
        setTsunamiPoints(pts)
      })
      .catch(() => setTsunamiPoints([]))
    return () => { cancelled = true }
  }, [layers.tsunami])

  // Anomaly markers from anomaly detector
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
      size: a.severity === 'critical' ? 1.0 : a.severity === 'high' ? 0.75 : 0.5,
      severity: a.severity,
    }))

  // Build allPoints based on active layers
  const allPoints = [
    ...(layers.earthquakes ? earthquakes : []),
    ...(layers.uap ? uapPoints : []),
    ...(layers.nuclear ? nuclearPoints : []),
    ...(layers.bigfoot ? bigfootPoints : []),
    ...(layers.iss && issPoint ? [issPoint] : []),
    ...(layers.tsunami ? tsunamiPoints : []),
    ...anomalyPoints,
  ]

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

  const typeLabels = {
    quake:   '🔴 EARTHQUAKE',
    uap:     '🟢 UAP SIGHTING',
    iss:     '🛰 ISS POSITION',
    tsunami: '⚠️ TSUNAMI WARNING',
    nuclear: '⚛️ NUCLEAR FACILITY',
    bigfoot: '🦶 BIGFOOT SIGHTING',
    anomaly: '🚨 ANOMALY DETECTED',
    area:    '📍 AREA',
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
      <div style="font-weight:600;color:${p.color};margin-bottom:4px">${typeLabels[p.type] || p.type}</div>
      <div>${p.label}</div>
      ${p.mag ? `<div style="margin-top:4px;font-size:12px;color:#94a3b8">Magnitude: ${p.mag} · Depth: ${p.depth}km</div>` : ''}
      ${p.type === 'iss' ? `<div style="margin-top:4px;font-size:12px;color:#94a3b8">Lat: ${p.lat.toFixed(2)}° · Lng: ${p.lng.toFixed(2)}°</div>` : ''}
    </div>`
  }

  // Dynamic legend entries — only active layers with data
  const legendEntries = [
    layers.earthquakes && { color: QUAKE_COLOR,   label: 'Earthquakes',         count: earthquakes.length },
    layers.uap         && { color: UAP_COLOR,     label: 'UAP Sightings',        count: uapPoints.length },
    layers.nuclear     && { color: NUCLEAR_COLOR, label: 'Nuclear Facilities',   count: nuclearPoints.length },
    layers.bigfoot     && { color: BIGFOOT_COLOR, label: 'Bigfoot Sightings',    count: bigfootPoints.length },
    layers.iss && issPoint && { color: ISS_COLOR, label: 'ISS',                  count: 1 },
    layers.tsunami     && { color: TSUNAMI_COLOR, label: 'Tsunami',              count: tsunamiPoints.length },
    anomalyPoints.length > 0 && { color: ANOMALY_COLOR, label: 'Anomaly Markers', count: anomalyPoints.length },
  ].filter(Boolean)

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

      {/* Toggle Panel */}
      <div style={{
        position: 'absolute', top: 72, right: 16, zIndex: 20,
        background: 'rgba(10,10,20,0.85)', backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10,
        padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 4,
        minWidth: 160,
      }}>
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', padding: '0 6px 4px', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: 2 }}>
          LAYERS
        </div>
        {LAYER_CONFIG.map(({ key, label, color, icon: Icon, external }) => {
          const isActive = layers[key]
          const isExternal = !!external
          return (
            <button
              key={key}
              onClick={() => toggleLayer(key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: isActive && !isExternal ? `${color}18` : 'transparent',
                border: `1px solid ${isActive && !isExternal ? `${color}55` : 'rgba(255,255,255,0.06)'}`,
                borderRadius: 7, padding: '6px 8px',
                cursor: 'pointer', transition: 'all 0.2s',
                width: '100%', textAlign: 'left',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = `${color}25` }}
              onMouseLeave={e => { e.currentTarget.style.background = isActive && !isExternal ? `${color}18` : 'transparent' }}
            >
              <div style={{
                width: 22, height: 22, borderRadius: 5, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                background: isActive && !isExternal ? `${color}30` : 'rgba(255,255,255,0.05)',
                transition: 'all 0.2s',
              }}>
                <Icon size={13} color={isActive || isExternal ? color : 'rgba(255,255,255,0.3)'} />
              </div>
              <span style={{
                fontSize: 12, fontWeight: 500, flex: 1,
                color: isActive && !isExternal ? color : 'rgba(255,255,255,0.5)',
                transition: 'color 0.2s',
              }}>
                {label}
              </span>
              {isExternal ? (
                <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)' }}>&#8599;</span>
              ) : (
                <div style={{
                  width: 28, height: 14, borderRadius: 7,
                  background: isActive ? color : 'rgba(255,255,255,0.1)',
                  position: 'relative', transition: 'background 0.2s',
                }}>
                  <div style={{
                    width: 10, height: 10, borderRadius: '50%',
                    background: '#fff', position: 'absolute', top: 2,
                    left: isActive ? 16 : 2, transition: 'left 0.2s',
                  }} />
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Legend — dynamic based on active layers */}
      {legendEntries.length > 0 && (
        <div style={{
          position: 'absolute', bottom: 80, left: 16, zIndex: 20,
          background: 'rgba(10,10,20,0.85)', backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10,
          padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 6,
        }}>
          {legendEntries.map(({ color, label, count }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
              <div style={{
                width: 10, height: 10, borderRadius: '50%',
                background: color, boxShadow: `0 0 8px ${color}`,
                ...(label === 'ISS' ? { animation: 'issPulse 2s ease-in-out infinite' } : {}),
              }} />
              <span style={{ color: 'rgba(255,255,255,0.7)' }}>{label}</span>
              <span style={{ color, fontSize: 11, fontWeight: 600 }}>{count}</span>
            </div>
          ))}
        </div>
      )}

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
            pointAltitude={d => d.type === 'iss' ? 0.06 : 0.01}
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
              {typeLabels[selectedPoint.type] || selectedPoint.type}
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
          {selectedPoint.type === 'iss' && (
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 4 }}>
              Lat: {selectedPoint.lat.toFixed(4)}° · Lng: {selectedPoint.lng.toFixed(4)}°
            </div>
          )}
          {selectedPoint.type === 'nuclear' && (
            <div style={{ fontSize: 12, color: '#FFD700', background: 'rgba(255,215,0,0.08)', borderRadius: 6, padding: '5px 10px', marginBottom: 4 }}>
              {selectedPoint.facilityType === 'military' ? 'Military Nuclear Facility' : 'Commercial Nuclear Power Plant'} · {selectedPoint.time}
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
