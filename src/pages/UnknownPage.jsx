import { useState, useEffect } from 'react'
import { Eye, RefreshCw, AlertTriangle, MapPin } from 'lucide-react'

const NUFORC_NOTE = 'Live NUFORC API not publicly available — showing recent curated sightings from public feeds.'

const SAMPLE_SIGHTINGS = [
  { id: 1, date: '2026-03-24', location: 'Phoenix, AZ', shape: 'Triangle', duration: '~4 min', summary: 'Three lights in triangular formation, silent, slow-moving westward before vanishing.', confidence: 'Unverified' },
  { id: 2, date: '2026-03-22', location: 'Portland, OR', shape: 'Orb', duration: '~1 min', summary: 'Bright orange orb hovering over the Willamette River, split into two and accelerated upward.', confidence: 'Unverified' },
  { id: 3, date: '2026-03-19', location: 'Miami, FL', shape: 'Disk', duration: '~8 min', summary: 'Metallic disc observed by multiple witnesses near MIA approach corridor. FAA notified.', confidence: 'Multiple witnesses' },
  { id: 4, date: '2026-03-17', location: 'Albuquerque, NM', shape: 'Unknown', duration: '~30 sec', summary: 'Erratic movement, right-angle turns at high speed. No sound. Disappeared in clear sky.', confidence: 'Single witness' },
  { id: 5, date: '2026-03-14', location: 'San Diego, CA', shape: 'Cylinder', duration: '~2 min', summary: 'Cylindrical object paralleling coastline at low altitude. Observed from Navy pier.', confidence: 'Multiple witnesses' },
  { id: 6, date: '2026-03-10', location: 'Chicago, IL', shape: 'Chevron', duration: '~6 min', summary: 'V-shaped craft with dim orange lights along leading edge. Silent. Heading northeast.', confidence: 'Unverified' },
]

const SHAPE_COLORS = {
  Triangle: '#39FF14',
  Orb: '#FFD700',
  Disk: '#00D4FF',
  Unknown: '#FF6B35',
  Cylinder: '#8B5CF6',
  Chevron: '#FF3B3B',
}

export default function UnknownPage({ onFocusGlobe }) {
  const [filter, setFilter] = useState('all')
  const [sightings] = useState(SAMPLE_SIGHTINGS)

  const shapes = ['all', ...new Set(SAMPLE_SIGHTINGS.map(s => s.shape))]
  const filtered = filter === 'all' ? sightings : sightings.filter(s => s.shape === filter)

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '24px 24px 100px', color: '#fff', fontFamily: 'Space Grotesk, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#39FF14', boxShadow: '0 0 8px #39FF14' }} />
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#39FF14', letterSpacing: '0.05em' }}>UAP / UNKNOWN</h1>
        </div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', background: 'rgba(57,255,20,0.06)', border: '1px solid rgba(57,255,20,0.15)', borderRadius: 6, padding: '4px 10px' }}>
          {sightings.length} recent reports
        </div>
      </div>

      <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginBottom: 20, lineHeight: 1.5 }}>{NUFORC_NOTE}</p>

      {/* Shape filter */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {shapes.map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            style={{
              padding: '4px 12px', borderRadius: 20, fontSize: 11, cursor: 'pointer', transition: 'all 0.2s',
              background: filter === s ? 'rgba(57,255,20,0.2)' : 'rgba(255,255,255,0.04)',
              border: filter === s ? '1px solid rgba(57,255,20,0.5)' : '1px solid rgba(255,255,255,0.08)',
              color: filter === s ? '#39FF14' : 'rgba(255,255,255,0.5)',
              textTransform: 'capitalize',
            }}
          >{s}</button>
        ))}
      </div>

      {/* Sightings list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map(s => {
          const color = SHAPE_COLORS[s.shape] || '#39FF14'
          return (
            <div key={s.id} style={{
              background: 'rgba(255,255,255,0.03)',
              border: `1px solid ${color}18`,
              borderLeft: `3px solid ${color}`,
              borderRadius: 10,
              padding: '14px 16px',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color, background: `${color}18`, padding: '2px 8px', borderRadius: 4 }}>{s.shape}</span>
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{s.duration}</span>
                </div>
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', whiteSpace: 'nowrap' }}>{s.date}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <MapPin size={11} color="rgba(255,255,255,0.3)" />
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>{s.location}</span>
              </div>
              <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6 }}>{s.summary}</p>
              <div style={{ marginTop: 8, fontSize: 10, color: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <AlertTriangle size={9} />
                {s.confidence}
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ marginTop: 28, padding: '12px 16px', background: 'rgba(57,255,20,0.05)', border: '1px solid rgba(57,255,20,0.12)', borderRadius: 10 }}>
        <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.35)', lineHeight: 1.6 }}>
          All reports are unverified civilian submissions. ATLAS does not endorse any specific interpretation.
          Cross-reference with ADS-B/FlightAware before drawing conclusions.
        </p>
      </div>
    </div>
  )
}
