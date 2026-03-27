import { useState, useEffect } from 'react'
import { RefreshCw, ExternalLink, Satellite } from 'lucide-react'
import { NASA_API_KEY } from '../utils/api'

const PLANETS = [
  { name: 'Mercury', emoji: '🪨', color: '#A0A0A0', distance: '57.9M km', diameter: '4,879 km', gravity: '3.7 m/s²', moons: 0, day: '59 Earth days', year: '88 days', temp: '-180°C to 430°C', fact: 'Despite being closest to the Sun, Mercury is not the hottest planet.' },
  { name: 'Venus', emoji: '🌕', color: '#FFD700', distance: '108.2M km', diameter: '12,104 km', gravity: '8.87 m/s²', moons: 0, day: '243 Earth days', year: '225 days', temp: '462°C avg', fact: 'Venus rotates backward and is hotter than Mercury due to greenhouse gases.' },
  { name: 'Earth', emoji: '🌍', color: '#00D4FF', distance: '149.6M km', diameter: '12,742 km', gravity: '9.81 m/s²', moons: 1, day: '24 hours', year: '365.25 days', temp: '-89°C to 57°C', fact: 'The only known planet with liquid water on its surface and confirmed life.' },
  { name: 'Mars', emoji: '🔴', color: '#FF6B35', distance: '227.9M km', diameter: '6,779 km', gravity: '3.72 m/s²', moons: 2, day: '24h 37m', year: '687 days', temp: '-87°C to 20°C', fact: 'Home to Olympus Mons, the tallest volcano in the solar system at 21.9 km.' },
  { name: 'Jupiter', emoji: '🟤', color: '#D4A57A', distance: '778.5M km', diameter: '139,820 km', gravity: '24.79 m/s²', moons: 95, day: '9h 55m', year: '11.86 years', temp: '-110°C avg', fact: 'The Great Red Spot is a storm larger than Earth, raging for 350+ years.' },
  { name: 'Saturn', emoji: '🪐', color: '#F4D03F', distance: '1.434B km', diameter: '116,460 km', gravity: '10.44 m/s²', moons: 146, day: '10h 42m', year: '29.46 years', temp: '-140°C avg', fact: 'Saturn is less dense than water — it would float in a giant bathtub.' },
  { name: 'Uranus', emoji: '🔵', color: '#5DADE2', distance: '2.871B km', diameter: '50,724 km', gravity: '8.87 m/s²', moons: 28, day: '17h 14m', year: '84 years', temp: '-224°C avg', fact: 'Uranus rotates on its side, likely from an ancient collision.' },
  { name: 'Neptune', emoji: '🔷', color: '#2E86C1', distance: '4.495B km', diameter: '49,244 km', gravity: '11.15 m/s²', moons: 16, day: '16h 6m', year: '165 years', temp: '-218°C avg', fact: 'Neptune has the strongest winds in the solar system, up to 2,100 km/h.' },
]

const ACTIVE_MISSIONS = [
  { name: 'ISS', target: 'Low Earth Orbit', status: 'Active', since: '1998', org: 'NASA/ESA/JAXA/Roscosmos', color: '#00D4FF', description: 'International Space Station — continuously crewed orbital laboratory', liveUrl: 'https://spotthestation.nasa.gov/' },
  { name: 'Perseverance', target: 'Mars (Jezero Crater)', status: 'Active', since: '2021', org: 'NASA/JPL', color: '#FF6B35', description: 'Mars rover searching for signs of ancient microbial life' },
  { name: 'Curiosity', target: 'Mars (Gale Crater)', status: 'Active', since: '2012', org: 'NASA/JPL', color: '#FF6B35', description: 'Mars rover studying climate and geology, still operational after 12+ years' },
  { name: 'James Webb', target: 'L2 Lagrange Point', status: 'Active', since: '2022', org: 'NASA/ESA/CSA', color: '#FFD700', description: 'Most powerful space telescope ever built, observing the earliest galaxies', liveUrl: 'https://webbtelescope.org/resource-gallery/images' },
  { name: 'Voyager 1', target: 'Interstellar Space', status: 'Active', since: '1977', org: 'NASA/JPL', color: '#8B5CF6', description: 'Farthest human-made object — 24+ billion km from Earth, still sending data' },
  { name: 'Voyager 2', target: 'Interstellar Space', status: 'Active', since: '1977', org: 'NASA/JPL', color: '#8B5CF6', description: 'Only spacecraft to visit Uranus and Neptune, now in interstellar space' },
  { name: 'Juno', target: 'Jupiter Orbit', status: 'Active', since: '2016', org: 'NASA/JPL', color: '#D4A57A', description: 'Studying Jupiter\'s atmosphere, magnetic field, and interior structure' },
  { name: 'OSIRIS-APEX', target: 'Asteroid Apophis', status: 'En Route', since: '2023', org: 'NASA', color: '#39FF14', description: 'Heading to asteroid Apophis for 2029 close approach study' },
  { name: 'Europa Clipper', target: 'Jupiter/Europa', status: 'En Route', since: '2024', org: 'NASA/JPL', color: '#00D4FF', description: 'Investigating Europa\'s ocean for conditions suitable for life' },
  { name: 'Lucy', target: 'Trojan Asteroids', status: 'En Route', since: '2021', org: 'NASA', color: '#FFD700', description: 'First mission to study Jupiter\'s Trojan asteroids' },
]

export default function SolarSystemPage() {
  const [issPos, setIssPos] = useState(null)
  const [expandedPlanet, setExpandedPlanet] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchISS = () => {
    setLoading(true)
    fetch('http://api.open-notify.org/iss-now.json')
      .then(r => r.json())
      .then(data => {
        if (data.message === 'success') {
          setIssPos({ lat: parseFloat(data.iss_position.latitude), lng: parseFloat(data.iss_position.longitude) })
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    fetchISS()
    const interval = setInterval(fetchISS, 15000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '24px 24px 100px', color: '#fff', fontFamily: 'Space Grotesk, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FFD700', boxShadow: '0 0 8px #FFD700', animation: 'pulse-dot 2s ease-in-out infinite' }} />
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#FFD700', letterSpacing: '0.06em' }}>SOLAR SYSTEM</h1>
        </div>
        <a
          href="https://eyes.nasa.gov/apps/solar-system/"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,215,0,0.1)', border: '1px solid rgba(255,215,0,0.3)',
            borderRadius: 8, padding: '6px 12px', color: '#FFD700',
            textDecoration: 'none', fontSize: 11, fontWeight: 600,
          }}
        >
          <ExternalLink size={12} />
          NASA Eyes 3D
        </a>
      </div>

      {/* ISS Position */}
      {issPos && (
        <div style={{
          background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: 12, padding: '14px 18px', marginBottom: 24,
          display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
        }}>
          <div style={{ fontSize: 28 }}>🛰</div>
          <div style={{ flex: 1, minWidth: 150 }}>
            <div style={{ fontSize: 10, color: 'rgba(0,212,255,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>ISS — Real-Time Position</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#00D4FF' }}>
              {issPos.lat.toFixed(4)}° {issPos.lat >= 0 ? 'N' : 'S'}, {issPos.lng.toFixed(4)}° {issPos.lng >= 0 ? 'E' : 'W'}
            </div>
          </div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>
            Altitude: ~408 km · Speed: ~27,600 km/h
          </div>
          <a
            href="https://spotthestation.nasa.gov/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 10, color: '#00D4FF', textDecoration: 'none', opacity: 0.7 }}
          >
            Track live →
          </a>
        </div>
      )}

      {/* Planets Grid */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>The Planets</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12, marginBottom: 32 }}>
        {PLANETS.map(planet => (
          <div
            key={planet.name}
            onClick={() => setExpandedPlanet(expandedPlanet === planet.name ? null : planet.name)}
            style={{
              background: `rgba(${planet.name === 'Earth' ? '0,212,255' : '255,255,255'},0.03)`,
              border: `1px solid ${planet.color}22`,
              borderLeft: `3px solid ${planet.color}`,
              borderRadius: 10, padding: '14px 16px',
              cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = `${planet.color}10`}
            onMouseLeave={e => e.currentTarget.style.background = `rgba(255,255,255,0.03)`}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 24 }}>{planet.emoji}</span>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: planet.color }}>{planet.name}</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)' }}>{planet.distance} from Sun</div>
              </div>
              <div style={{ marginLeft: 'auto', fontSize: 10, color: 'rgba(255,255,255,0.2)' }}>
                {planet.moons} moon{planet.moons !== 1 ? 's' : ''}
              </div>
            </div>
            {expandedPlanet === planet.name && (
              <div style={{ animation: 'float-in 0.2s ease' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px', marginBottom: 10 }}>
                  {[
                    ['Diameter', planet.diameter],
                    ['Gravity', planet.gravity],
                    ['Day Length', planet.day],
                    ['Year Length', planet.year],
                    ['Temperature', planet.temp],
                  ].map(([label, val]) => (
                    <div key={label}>
                      <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>{val}</div>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: 11, color: planet.color, fontStyle: 'italic', lineHeight: 1.5, padding: '8px 0', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  {planet.fact}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Active Missions */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>Active Space Missions</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 32 }}>
        {ACTIVE_MISSIONS.map(mission => (
          <div key={mission.name} style={{
            background: 'rgba(255,255,255,0.03)', border: `1px solid ${mission.color}18`,
            borderRadius: 10, padding: '14px 16px',
            display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start',
          }}>
            <div style={{ minWidth: 140 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <Satellite size={14} color={mission.color} />
                <span style={{ fontSize: 14, fontWeight: 700, color: mission.color }}>{mission.name}</span>
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{mission.org}</div>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>Target</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>{mission.target}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>{mission.description}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{
                fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
                color: mission.status === 'Active' ? '#39FF14' : '#FFD700',
                background: mission.status === 'Active' ? 'rgba(57,255,20,0.1)' : 'rgba(255,215,0,0.1)',
                border: `1px solid ${mission.status === 'Active' ? 'rgba(57,255,20,0.3)' : 'rgba(255,215,0,0.3)'}`,
                borderRadius: 4, padding: '2px 8px', marginBottom: 4,
              }}>
                {mission.status.toUpperCase()}
              </div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)' }}>Since {mission.since}</div>
              {mission.liveUrl && (
                <a href={mission.liveUrl} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 10, color: mission.color, textDecoration: 'none', marginTop: 4, display: 'block' }}>
                  Live →
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Solar System Explorer Links */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>Explore Further</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
        {[
          { name: 'NASA Eyes on the Solar System', desc: 'Interactive 3D visualization of every planet, moon, and spacecraft', url: 'https://eyes.nasa.gov/apps/solar-system/', color: '#FFD700' },
          { name: 'Solar System Scope', desc: 'Real-time 3D solar system model with accurate positions', url: 'https://www.solarsystemscope.com/', color: '#00D4FF' },
          { name: 'Spot the Station', desc: 'Track the ISS and find when it passes over your location', url: 'https://spotthestation.nasa.gov/', color: '#39FF14' },
          { name: 'JPL Small-Body Database', desc: 'Track asteroids, comets, and near-Earth objects', url: 'https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html', color: '#FF6B35' },
          { name: 'Exoplanet Archive', desc: 'NASA database of confirmed exoplanets — 5,600+ discovered', url: 'https://exoplanetarchive.ipac.caltech.edu/', color: '#8B5CF6' },
          { name: 'DSN Now', desc: 'Watch NASA Deep Space Network communicate with spacecraft in real-time', url: 'https://eyes.nasa.gov/dsn/dsn.html', color: '#FF3B3B' },
        ].map(link => (
          <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer"
            style={{
              textDecoration: 'none', display: 'block',
              background: 'rgba(255,255,255,0.03)', border: `1px solid ${link.color}22`,
              borderRadius: 10, padding: '14px 16px', transition: 'background 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: link.color, marginBottom: 6 }}>{link.name}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>{link.desc}</div>
            <div style={{ fontSize: 10, color: link.color, marginTop: 8, opacity: 0.7 }}>Open →</div>
          </a>
        ))}
      </div>
    </div>
  )
}
