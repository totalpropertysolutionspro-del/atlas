import { useState, useEffect } from 'react'
import { Orbit, RefreshCw } from 'lucide-react'
import { NASA_API_KEY } from '../utils/api'

const MARS_FACTS = [
  { label: 'Distance from Sun',  value: '227.9 million km',          icon: '☀️' },
  { label: 'Diameter',           value: '6,779 km (53% of Earth)',    icon: '⭕' },
  { label: 'Surface Temperature', value: '−87°C to 20°C',            icon: '🌡️' },
  { label: 'Gravity',            value: '3.72 m/s² (38% of Earth)',   icon: '⬇️' },
  { label: 'Day Length (Sol)',    value: '24h 37m 22s',               icon: '🔄' },
  { label: 'Year Length',        value: '687 Earth days',             icon: '📅' },
  { label: 'Moons',              value: 'Phobos & Deimos',            icon: '🌑' },
  { label: 'Active Rovers',      value: 'Perseverance + Curiosity',   icon: '🤖' },
]

export default function MarsPage() {
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [solDate, setSolDate] = useState(null)

  const fetchPhotos = async () => {
    setLoading(true)
    try {
      // NASA Image & Video Library — search for recent Mars rover images
      const queries = ['perseverance mars rover 2024', 'curiosity mars rover', 'mars surface rover']
      for (const q of queries) {
        const res = await fetch(`https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image&page_size=12`)
        if (!res.ok) continue
        const data = await res.json()
        const items = data.collection?.items || []
        if (items.length > 0) {
          const mapped = items.slice(0, 9).map((item, i) => ({
            id: i,
            img_src: item.links?.[0]?.href || '',
            camera: { full_name: item.data?.[0]?.secondary_creator || item.data?.[0]?.center || 'NASA/JPL' },
            earth_date: item.data?.[0]?.date_created?.split('T')[0] || '',
          }))
          setSolDate(null)
          setPhotos(mapped)
          setLoading(false)
          return
        }
      }
    } catch {
      // silently fail
    }
    setLoading(false)
  }

  useEffect(() => { fetchPhotos() }, [])

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '24px 24px 100px', color: '#fff', fontFamily: 'Space Grotesk, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(255,107,53,0.15)', border: '1px solid rgba(255,107,53,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Orbit size={18} color="#FF6B35" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#FF6B35' }}>MARS MAP</h1>
            <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Red Planet exploration &amp; rover images</p>
          </div>
        </div>
        <button onClick={fetchPhotos} style={{
          background: 'rgba(255,107,53,0.15)', border: '1px solid rgba(255,107,53,0.3)',
          borderRadius: 8, padding: '6px 12px', color: '#FF6B35', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 6, fontSize: 12,
        }}>
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {/* Mars Name Certificate */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
        Your Name on Mars
      </h2>
      <div style={{ background: '#000', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,107,53,0.2)', marginBottom: 24 }}>
        <iframe
          src="https://mars.nasa.gov/layout/embed/send-your-name/future/certificate/?cn=Miguel+Medina"
          style={{ width: '100%', height: 340, border: 'none', display: 'block' }}
          title="Mars Name Certificate"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      {/* Mars Now Embed */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
        Mars Now — Active Missions
      </h2>
      <div style={{ background: '#000', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,107,53,0.15)', marginBottom: 24 }}>
        <iframe
          src="https://mars.nasa.gov/explore/mars-now/"
          style={{ width: '100%', height: 520, border: 'none', display: 'block' }}
          title="NASA Mars Now"
          sandbox="allow-scripts allow-same-origin allow-popups"
        />
        <div style={{ padding: '10px 16px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end' }}>
          <a
            href="https://mars.nasa.gov/explore/mars-now/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 12, color: '#FF6B35', textDecoration: 'none', opacity: 0.6 }}
          >
            Open in NASA →
          </a>
        </div>
      </div>

      {/* Perseverance Photos */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', margin: 0 }}>
          Mars Rover Photos{solDate != null && <span style={{ color: '#FF6B35', marginLeft: 8 }}>— Sol {solDate}</span>}
        </h2>
      </div>
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.3)', marginBottom: 24 }}>Loading rover images...</div>
      ) : photos.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginBottom: 24 }}>
          {photos.map(photo => (
            <div key={photo.id} style={{
              background: 'rgba(255,107,53,0.05)', border: '1px solid rgba(255,107,53,0.15)',
              borderRadius: 10, overflow: 'hidden',
            }}>
              <img
                src={photo.img_src}
                alt={photo.camera.full_name}
                style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }}
              />
              <div style={{ padding: '8px 10px' }}>
                <div style={{ fontSize: 11, color: '#FF6B35', marginBottom: 2 }}>{photo.camera.full_name}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{photo.earth_date}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.3)', marginBottom: 24 }}>No photos available</div>
      )}

      {/* Mars Facts */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
        Mars Facts
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
        {MARS_FACTS.map(fact => (
          <div key={fact.label} style={{
            background: 'rgba(255,107,53,0.04)', border: '1px solid rgba(255,107,53,0.1)',
            borderRadius: 10, padding: '14px 16px',
          }}>
            <div style={{ fontSize: 20, marginBottom: 8 }}>{fact.icon}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{fact.label}</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#FF6B35' }}>{fact.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
