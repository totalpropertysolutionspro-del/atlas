import { useState, useEffect } from 'react'
import { Telescope, RefreshCw, Sun, Zap, Moon, Star } from 'lucide-react'
import { NASA_API_KEY } from '../utils/api'

function StatCard({ icon: Icon, label, value, unit, color }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      border: `1px solid ${color}22`,
      borderRadius: 12,
      padding: '16px 20px',
      display: 'flex', flexDirection: 'column', gap: 6,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.5)' }}>
        <Icon size={14} />
        <span style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{label}</span>
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color, fontFamily: 'Space Grotesk, monospace' }}>
        {value ?? '—'}
        {unit && <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginLeft: 4 }}>{unit}</span>}
      </div>
    </div>
  )
}

export default function CosmicPage() {
  const [solarWind, setSolarWind] = useState(null)
  const [apod, setApod] = useState(null)
  const [neo, setNeo] = useState(null)
  const [launches, setLaunches] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(null)
  const [errors, setErrors] = useState({})

  const fetchData = () => {
    setLoading(true)

    // Solar wind
    fetch('https://services.swpc.noaa.gov/products/solar-wind/plasma-7-day.json')
      .then(r => r.json())
      .then(data => {
        const last = data[data.length - 1]
        setSolarWind({ density: parseFloat(last[1]).toFixed(1), speed: parseFloat(last[2]).toFixed(0), temp: parseFloat(last[3]).toExponential(2) })
        setLastUpdate(new Date())
        setLoading(false)
      })
      .catch(() => {
        setErrors(prev => ({ ...prev, solar: 'Solar wind data unavailable' }))
        setLoading(false)
      })

    // NASA APOD
    fetch(`https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then(data => setApod(data))
      .catch(() => setErrors(prev => ({ ...prev, apod: 'APOD unavailable' })))

    // NASA NEO
    const today = new Date().toISOString().split('T')[0]
    fetch(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&api_key=${NASA_API_KEY}`)
      .then(r => r.json())
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then(data => {
        const allNeo = Object.values(data.near_earth_objects || {}).flat()
        const hazardous = allNeo.filter(n => n.is_potentially_hazardous_asteroid)
        setNeo({ total: allNeo.length, hazardous: hazardous.length, closest: allNeo.sort((a, b) => parseFloat(a.close_approach_data[0]?.miss_distance?.kilometers) - parseFloat(b.close_approach_data[0]?.miss_distance?.kilometers))[0] })
      })
      .catch(() => setErrors(prev => ({ ...prev, neo: 'NEO data unavailable' })))

    // Upcoming launches
    fetch('https://fdo.rocketlaunch.live/json/launches/next/5')
      .then(r => r.json())
      .then(data => setLaunches(data.result || []))
      .catch(() => setErrors(prev => ({ ...prev, launches: 'Launch data unavailable' })))
  }

  useEffect(() => { fetchData() }, [])

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '24px 24px 100px', color: '#fff', fontFamily: 'Space Grotesk, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#8B5CF6', boxShadow: '0 0 8px #8B5CF6' }} />
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#8B5CF6', letterSpacing: '0.05em' }}>COSMIC WATCH</h1>
        </div>
        <button
          onClick={fetchData}
          style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 8, padding: '6px 12px', color: '#8B5CF6', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}
        >
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Fetching...' : 'Refresh'}
        </button>
      </div>

      {lastUpdate && (
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginBottom: 20 }}>
          Updated {lastUpdate.toLocaleTimeString()}
        </p>
      )}

      {/* Solar Wind Stats */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Solar Wind (Real-time)</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginBottom: 32 }}>
        <StatCard icon={Sun} label="Density" value={solarWind?.density} unit="p/cm³" color="#FFD700" />
        <StatCard icon={Zap} label="Speed" value={solarWind?.speed} unit="km/s" color="#8B5CF6" />
        <StatCard icon={Moon} label="Temperature" value={solarWind?.temp} unit="K" color="#00D4FF" />
      </div>

      {/* NEO */}
      {neo && (
        <>
          <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Near Earth Objects — Today</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginBottom: 32 }}>
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 12, padding: '16px 20px' }}>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Total Objects</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#00D4FF' }}>{neo.total}</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,59,59,0.2)', borderRadius: 12, padding: '16px 20px' }}>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Potentially Hazardous</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#FF3B3B' }}>{neo.hazardous}</div>
            </div>
            {neo.closest && (
              <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,215,0,0.2)', borderRadius: 12, padding: '16px 20px' }}>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Closest Approach</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#FFD700', lineHeight: 1.3 }}>{neo.closest.name}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
                  {Math.round(parseFloat(neo.closest.close_approach_data[0]?.miss_distance?.kilometers)).toLocaleString()} km
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* APOD */}
      {apod && (
        <>
          <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
            NASA — Astronomy Picture of the Day
          </h2>
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 12, overflow: 'hidden', marginBottom: 32 }}>
            {apod.media_type === 'image' ? (
              <img
                src={apod.hdurl || apod.url}
                alt={apod.title}
                style={{ width: '100%', maxHeight: 400, objectFit: 'cover', display: 'block' }}
              />
            ) : (
              <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
                <iframe
                  src={apod.url}
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                  allowFullScreen
                />
              </div>
            )}
            <div style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Star size={14} color="#8B5CF6" />
                <span style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>{apod.title}</span>
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginBottom: 10 }}>{apod.date}</div>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, margin: 0 }}>
                {apod.explanation?.slice(0, 400)}{apod.explanation?.length > 400 ? '...' : ''}
              </p>
              {apod.copyright && (
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 10 }}>© {apod.copyright}</div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Upcoming Launches */}
      {launches.length > 0 && (
        <>
          <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12, marginTop: 32 }}>
            Upcoming Space Launches
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 32 }}>
            {launches.map((launch, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 10, padding: '14px 16px', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ minWidth: 160 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#8B5CF6', marginBottom: 4 }}>{launch.name || launch.vehicle?.name || 'TBD'}</div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{launch.provider?.name || 'Unknown provider'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>Mission</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{launch.mission_description || launch.mission || '—'}</div>
                </div>
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>Date</div>
                  <div style={{ fontSize: 12, color: '#FFD700' }}>{launch.t0 ? new Date(launch.t0).toLocaleDateString() : launch.win_open ? new Date(launch.win_open).toLocaleDateString() : 'TBD'}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Space Galleries */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12, marginTop: launches.length > 0 ? 0 : 32 }}>
        Space Telescope Galleries
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12, marginBottom: 32 }}>
        {[
          { name: 'James Webb Space Telescope', desc: 'Latest JWST images from the deepest views of the universe', url: 'https://webbtelescope.org/resource-gallery/images', color: '#00D4FF' },
          { name: 'Hubble Space Telescope', desc: 'Iconic Hubble imagery spanning 30+ years of cosmic discovery', url: 'https://hubblesite.org/images', color: '#FFD700' },
          { name: 'NASA Image Gallery', desc: 'Full NASA image and video library across all missions', url: 'https://images.nasa.gov', color: '#8B5CF6' },
        ].map(g => (
          <a key={g.name} href={g.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'block', background: 'rgba(255,255,255,0.03)', border: `1px solid ${g.color}22`, borderRadius: 10, padding: '16px 18px', transition: 'background 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: g.color, marginBottom: 6 }}>{g.name}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>{g.desc}</div>
            <div style={{ fontSize: 10, color: g.color, marginTop: 8, opacity: 0.7 }}>Open gallery →</div>
          </a>
        ))}
      </div>

      {/* Space Weather Scale */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Space Weather Scales</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
        {[
          { label: 'Geomagnetic Storms (Kp)', desc: 'Disrupts satellites, power grids', color: '#FF6B35', src: 'NOAA Kp-index' },
          { label: 'Solar Radiation Storms', desc: 'Affects HF radio, polar routes', color: '#FFD700', src: 'NOAA GOES' },
          { label: 'Radio Blackouts', desc: 'X-ray flux impacts HF comms', color: '#8B5CF6', src: 'NOAA XRS' },
        ].map(item => (
          <div key={item.label} style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${item.color}22`, borderRadius: 10, padding: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: item.color, marginBottom: 6 }}>{item.label}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>{item.desc}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.05em' }}>Source: {item.src}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 32, padding: '12px 16px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)', borderRadius: 10 }}>
        <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
          Solar wind data from NOAA Space Weather Prediction Center. APOD and NEO data from NASA Open APIs (api.nasa.gov). Launch data from RocketLaunch.live.
        </p>
      </div>
    </div>
  )
}
