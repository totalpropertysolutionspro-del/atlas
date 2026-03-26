import { useState, useEffect, useRef, Suspense, lazy } from 'react'
import { Moon, RefreshCw, ExternalLink } from 'lucide-react'

const GlobeGL = lazy(() => import('react-globe.gl'))

function getMoonPhase() {
  const SYNODIC = 29.53059
  const KNOWN_NEW_MOON = new Date('2000-01-06T18:14:00Z').getTime()
  const daysSince = (Date.now() - KNOWN_NEW_MOON) / 86400000
  const normalized = ((daysSince % SYNODIC) + SYNODIC) % SYNODIC
  const illumination = Math.round((1 - Math.cos((normalized / SYNODIC) * 2 * Math.PI)) / 2 * 100)
  let name, emoji
  if (normalized < 1.85)       { name = 'New Moon';        emoji = '🌑' }
  else if (normalized < 7.38)  { name = 'Waxing Crescent'; emoji = '🌒' }
  else if (normalized < 9.22)  { name = 'First Quarter';   emoji = '🌓' }
  else if (normalized < 14.77) { name = 'Waxing Gibbous';  emoji = '🌔' }
  else if (normalized < 16.61) { name = 'Full Moon';       emoji = '🌕' }
  else if (normalized < 22.15) { name = 'Waning Gibbous';  emoji = '🌖' }
  else if (normalized < 23.99) { name = 'Last Quarter';    emoji = '🌗' }
  else                          { name = 'Waning Crescent'; emoji = '🌘' }
  return {
    name, emoji, illumination,
    daysInCycle: Math.round(normalized * 10) / 10,
    daysToNext: Math.round((SYNODIC - normalized) * 10) / 10,
  }
}

const MOON_FACTS = [
  { label: 'Distance from Earth', value: '384,400 km',               icon: '📏' },
  { label: 'Diameter',            value: '3,474 km',                  icon: '⭕' },
  { label: 'Surface Temperature', value: '−173°C to 127°C',           icon: '🌡️' },
  { label: 'Gravity',             value: '1.62 m/s² (16.6% of Earth)', icon: '⬇️' },
  { label: 'Orbital Period',      value: '27.3 days',                 icon: '🔄' },
  { label: 'Age',                 value: '4.53 billion years',        icon: '⏳' },
  { label: 'Crewed Landings',     value: '6 Apollo missions',         icon: '🚀' },
  { label: 'Surface Area',        value: '37.9 million km²',          icon: '🗺️' },
]

const LUNAR_LINKS = [
  { label: '🌍 Moon Trek (3D Interactive Map)', url: 'https://trek.nasa.gov/moon/' },
  { label: '📷 LRO Camera Images',             url: 'https://lroc.im/lroc' },
  { label: '🔭 Daily Moon Guide',              url: 'https://moon.nasa.gov/moon-observation/daily-moon-guide/' },
  { label: '🚀 Artemis Program',               url: 'https://www.nasa.gov/artemis/' },
]

// Moon texture from Three.js official repo
const MOON_TEXTURE = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/moon_1024.jpg'

export default function MoonPage() {
  const phase = getMoonPhase()
  const [photos, setPhotos]           = useState([])
  const [loadingPhotos, setLoadingPhotos] = useState(true)
  const globeRef = useRef(null)

  const fetchPhotos = () => {
    setLoadingPhotos(true)
    fetch('https://images-api.nasa.gov/search?q=moon+surface+lunar&media_type=image&year_start=2020&page_size=9')
      .then(r => r.json())
      .then(data => {
        const items = (data.collection?.items || [])
          .slice(0, 9)
          .map(item => ({
            id:    item.data?.[0]?.nasa_id,
            title: item.data?.[0]?.title,
            date:  item.data?.[0]?.date_created?.slice(0, 10),
            img:   item.links?.[0]?.href,
          }))
          .filter(p => p.img)
        setPhotos(items)
        setLoadingPhotos(false)
      })
      .catch(() => setLoadingPhotos(false))
  }

  useEffect(() => { fetchPhotos() }, [])

  return (
    <div style={{
      height: '100%', overflow: 'auto', padding: '24px 24px 100px',
      color: '#fff', fontFamily: 'Space Grotesk, sans-serif',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(200,214,229,0.1)', border: '1px solid rgba(200,214,229,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Moon size={18} color="#C8D6E5" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#C8D6E5' }}>MOON MAP</h1>
            <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Lunar exploration &amp; current phase</p>
          </div>
        </div>
        <button onClick={fetchPhotos} style={{
          background: 'rgba(200,214,229,0.1)', border: '1px solid rgba(200,214,229,0.3)',
          borderRadius: 8, padding: '6px 12px', color: '#C8D6E5', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 6, fontSize: 12,
        }}>
          <RefreshCw size={12} />
          Refresh
        </button>
      </div>

      {/* Phase + 3D Moon Globe — side by side */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 20, marginBottom: 24, alignItems: 'start' }}>
        <div>
          {/* Current Phase card */}
          <div style={{
            background: 'rgba(200,214,229,0.06)', border: '1px solid rgba(200,214,229,0.2)',
            borderRadius: 16, padding: '20px 24px', marginBottom: 16,
            display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap',
          }}>
            <div style={{ fontSize: 72, lineHeight: 1 }}>{phase.emoji}</div>
            <div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>Current Phase</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#C8D6E5', marginBottom: 12 }}>{phase.name}</div>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Illumination</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#FFD700' }}>{phase.illumination}%</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Day in Cycle</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#00D4FF' }}>{phase.daysInCycle}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Days to New Moon</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#8B5CF6' }}>{phase.daysToNext}</div>
                </div>
              </div>
            </div>
          </div>

          {/* External links */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {LUNAR_LINKS.map(link => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: 12, color: '#C8D6E5',
                  background: 'rgba(200,214,229,0.08)', border: '1px solid rgba(200,214,229,0.2)',
                  borderRadius: 8, padding: '8px 14px', textDecoration: 'none',
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(200,214,229,0.15)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(200,214,229,0.08)'}
              >
                {link.label} <ExternalLink size={10} />
              </a>
            ))}
          </div>
        </div>

        {/* 3D Interactive Moon Globe */}
        <div style={{
          width: 300, height: 300, borderRadius: '50%', overflow: 'hidden',
          border: '1px solid rgba(200,214,229,0.2)',
          background: '#000', flexShrink: 0,
          boxShadow: '0 0 40px rgba(200,214,229,0.12), 0 0 80px rgba(200,214,229,0.05)',
          position: 'relative',
        }}>
          <Suspense fallback={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#C8D6E5', fontSize: 12 }}>
              Loading Moon...
            </div>
          }>
            <GlobeGL
              ref={globeRef}
              width={300}
              height={300}
              globeImageUrl={MOON_TEXTURE}
              backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
              atmosphereColor="#C8D6E5"
              atmosphereAltitude={0.08}
              pointsData={[]}
              enablePointerInteraction={true}
            />
          </Suspense>
          {/* Label */}
          <div style={{
            position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)',
            fontSize: 9, color: 'rgba(200,214,229,0.5)', letterSpacing: '0.15em',
            textTransform: 'uppercase', background: 'rgba(0,0,0,0.6)',
            padding: '3px 8px', borderRadius: 4, pointerEvents: 'none',
          }}>INTERACTIVE · DRAG TO ROTATE</div>
        </div>
      </div>

      {/* NASA Lunar Images */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', margin: 0 }}>
          NASA Lunar Images
        </h2>
      </div>
      {loadingPhotos ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.3)', marginBottom: 24 }}>
          Loading lunar imagery...
        </div>
      ) : photos.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginBottom: 24 }}>
          {photos.map(photo => (
            <div key={photo.id} style={{
              background: 'rgba(200,214,229,0.05)', border: '1px solid rgba(200,214,229,0.15)',
              borderRadius: 10, overflow: 'hidden',
            }}>
              <img
                src={photo.img}
                alt={photo.title}
                style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }}
                onError={e => { e.target.style.display = 'none' }}
              />
              <div style={{ padding: '8px 10px' }}>
                <div style={{ fontSize: 11, color: '#C8D6E5', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {photo.title}
                </div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{photo.date}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.3)', marginBottom: 24 }}>
          No photos available
        </div>
      )}

      {/* Phase Cycle visualization */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
        Lunar Cycle
      </h2>
      <div style={{ display: 'flex', gap: 8, marginBottom: 32, flexWrap: 'wrap' }}>
        {[
          { emoji: '🌑', name: 'New' },
          { emoji: '🌒', name: 'Waxing Crescent' },
          { emoji: '🌓', name: 'First Quarter' },
          { emoji: '🌔', name: 'Waxing Gibbous' },
          { emoji: '🌕', name: 'Full' },
          { emoji: '🌖', name: 'Waning Gibbous' },
          { emoji: '🌗', name: 'Last Quarter' },
          { emoji: '🌘', name: 'Waning Crescent' },
        ].map(p => (
          <div
            key={p.name}
            style={{
              flex: '1 0 80px',
              background: phase.name === p.name ? 'rgba(200,214,229,0.12)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${phase.name === p.name ? 'rgba(200,214,229,0.4)' : 'rgba(255,255,255,0.06)'}`,
              borderRadius: 10, padding: '10px 8px', textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 4 }}>{p.emoji}</div>
            <div style={{ fontSize: 9, color: phase.name === p.name ? '#C8D6E5' : 'rgba(255,255,255,0.35)' }}>{p.name}</div>
          </div>
        ))}
      </div>

      {/* Moon Facts */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
        Lunar Facts
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
        {MOON_FACTS.map(fact => (
          <div key={fact.label} style={{
            background: 'rgba(200,214,229,0.04)', border: '1px solid rgba(200,214,229,0.1)',
            borderRadius: 10, padding: '14px 16px',
          }}>
            <div style={{ fontSize: 20, marginBottom: 8 }}>{fact.icon}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{fact.label}</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#C8D6E5' }}>{fact.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
