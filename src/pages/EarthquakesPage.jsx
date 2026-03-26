import { useState, useEffect } from 'react'
import { Activity, RefreshCw, ChevronUp, ChevronDown, MapPin } from 'lucide-react'

export default function EarthquakesPage({ onFocusGlobe }) {
  const [quakes, setQuakes] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('time')
  const [sortDir, setSortDir] = useState('desc')
  const [lastUpdate, setLastUpdate] = useState(null)
  const [minMag, setMinMag] = useState(0)

  const fetchQuakes = () => {
    setLoading(true)
    fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson')
      .then(r => r.json())
      .then(data => {
        const list = data.features.map(f => ({
          id: f.id,
          place: f.properties.place,
          mag: f.properties.mag,
          depth: f.geometry.coordinates[2],
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          time: f.properties.time,
          url: f.properties.url,
          tsunami: f.properties.tsunami,
          status: f.properties.status,
        }))
        setQuakes(list)
        setLastUpdate(new Date())
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    fetchQuakes()
    const interval = setInterval(fetchQuakes, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const toggleSort = (field) => {
    if (sortBy === field) setSortDir(d => d === 'desc' ? 'asc' : 'desc')
    else { setSortBy(field); setSortDir('desc') }
  }

  const sorted = [...quakes]
    .filter(q => q.mag >= minMag)
    .sort((a, b) => {
      const val = sortBy === 'mag' ? a.mag - b.mag :
                  sortBy === 'depth' ? a.depth - b.depth :
                  a.time - b.time
      return sortDir === 'desc' ? -val : val
    })

  const magColor = (m) => {
    if (m >= 7) return '#FF3B3B'
    if (m >= 6) return '#FF6B35'
    if (m >= 5) return '#FFD700'
    if (m >= 4) return '#FFA500'
    return 'rgba(255,255,255,0.5)'
  }

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <ChevronUp size={12} color="rgba(255,255,255,0.2)" />
    return sortDir === 'desc'
      ? <ChevronDown size={12} color="#00D4FF" />
      : <ChevronUp size={12} color="#00D4FF" />
  }

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '20px 20px 80px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'rgba(255,215,0,0.15)', border: '1px solid rgba(255,215,0,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Activity size={18} color="#FFD700" />
        </div>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>Earthquakes</h1>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
            M2.5+ last 24h · {sorted.length} events
            {lastUpdate && ` · Updated ${lastUpdate.toLocaleTimeString()}`}
          </p>
        </div>
        <button
          onClick={fetchQuakes}
          style={{
            marginLeft: 'auto', background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8,
            padding: '6px 12px', color: 'rgba(255,255,255,0.6)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6, fontSize: 12,
          }}
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Stats bar */}
      {quakes.length > 0 && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          {[
            { label: 'Total Events', value: quakes.length, color: '#00D4FF' },
            { label: 'Max Magnitude', value: Math.max(...quakes.map(q => q.mag)).toFixed(1), color: '#FF3B3B' },
            { label: 'Avg Magnitude', value: (quakes.reduce((s, q) => s + q.mag, 0) / quakes.length).toFixed(1), color: '#FFD700' },
            { label: 'M5.0+', value: quakes.filter(q => q.mag >= 5).length, color: '#FF6B35' },
          ].map(stat => (
            <div key={stat.label} style={{
              flex: '1 1 120px',
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 10, padding: '10px 14px',
            }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Min magnitude filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', alignSelf: 'center' }}>Min M:</span>
        {[0, 3, 4, 5, 6].map(m => (
          <button key={m} onClick={() => setMinMag(m)} style={{
            padding: '5px 12px', borderRadius: 20, fontSize: 12,
            background: minMag === m ? 'rgba(255,215,0,0.2)' : 'rgba(255,255,255,0.04)',
            border: minMag === m ? '1px solid rgba(255,215,0,0.4)' : '1px solid rgba(255,255,255,0.08)',
            color: minMag === m ? '#FFD700' : 'rgba(255,255,255,0.5)',
            cursor: 'pointer',
          }}>{m === 0 ? 'All' : `${m}.0+`}</button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.4)' }}>Loading earthquake data...</div>
      ) : (
        <div style={{
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12, overflow: 'hidden',
        }}>
          {/* Table header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '80px 1fr 90px 80px 80px 60px',
            padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.03)',
          }}>
            {[
              { label: 'Mag', field: 'mag' },
              { label: 'Location', field: 'place' },
              { label: 'Depth', field: 'depth' },
              { label: 'Time', field: 'time' },
              { label: 'Tsunami', field: null },
              { label: 'Globe', field: null },
            ].map(({ label, field }) => (
              <div
                key={label}
                onClick={() => field && toggleSort(field)}
                style={{
                  fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)',
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                  display: 'flex', alignItems: 'center', gap: 4,
                  cursor: field ? 'pointer' : 'default',
                }}
              >
                {label}
                {field && <SortIcon field={field} />}
              </div>
            ))}
          </div>

          {/* Rows */}
          {sorted.slice(0, 100).map(q => (
            <div
              key={q.id}
              style={{
                display: 'grid', gridTemplateColumns: '80px 1fr 90px 80px 80px 60px',
                padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)',
                transition: 'background 0.15s', cursor: 'pointer',
                alignItems: 'center',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              onClick={() => onFocusGlobe?.({
                lat: q.lat, lng: q.lng,
                label: `M${q.mag} — ${q.place}`,
                type: 'quake', mag: q.mag, depth: q.depth,
                time: new Date(q.time).toLocaleString(),
                color: '#FF3B3B', size: 0.5,
              })}
            >
              <div style={{
                fontSize: 18, fontWeight: 700, color: magColor(q.mag),
                textShadow: q.mag >= 5 ? `0 0 12px ${magColor(q.mag)}` : 'none',
              }}>
                {q.mag?.toFixed(1)}
              </div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', paddingRight: 8 }}>
                {q.place}
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
                {q.depth?.toFixed(0)}km
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
                {new Date(q.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div style={{ fontSize: 11 }}>
                {q.tsunami ? <span style={{ color: '#FF3B3B', fontWeight: 600 }}>⚠ YES</span>
                  : <span style={{ color: 'rgba(255,255,255,0.2)' }}>—</span>}
              </div>
              <div>
                <button style={{
                  background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.25)',
                  borderRadius: 6, padding: '4px 8px', cursor: 'pointer',
                  color: '#00D4FF', fontSize: 11,
                }}><MapPin size={11} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
