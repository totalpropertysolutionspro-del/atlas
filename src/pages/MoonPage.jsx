import { Moon } from 'lucide-react'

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
    name,
    emoji,
    illumination,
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

export default function MoonPage() {
  const phase = getMoonPhase()

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '24px 24px 100px', color: '#fff', fontFamily: 'Space Grotesk, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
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

      {/* Current Phase */}
      <div style={{
        background: 'rgba(200,214,229,0.06)', border: '1px solid rgba(200,214,229,0.2)',
        borderRadius: 16, padding: '20px 24px', marginBottom: 24,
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

      {/* NASA Moon Guide Embed */}
      <h2 style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
        NASA Daily Moon Guide
      </h2>
      <div style={{ background: '#000', borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(200,214,229,0.1)', marginBottom: 24 }}>
        <iframe
          src="https://moon.nasa.gov/moon-observation/daily-moon-guide/"
          style={{ width: '100%', height: 520, border: 'none', display: 'block' }}
          title="NASA Daily Moon Guide"
          sandbox="allow-scripts allow-same-origin allow-popups"
        />
        <div style={{ padding: '10px 16px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end' }}>
          <a
            href="https://moon.nasa.gov/moon-observation/daily-moon-guide/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 12, color: '#C8D6E5', textDecoration: 'none', opacity: 0.6 }}
          >
            Open in NASA →
          </a>
        </div>
      </div>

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
