import { Globe, Radio, Activity, Telescope, Eye, Newspaper, Moon, Orbit, BookMarked, Sun, AlertTriangle } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'globe',     icon: Globe,          label: 'Globe',    color: '#00D4FF' },
  { id: 'live',      icon: Radio,          label: 'Live',     color: '#FF3B3B' },
  { id: 'quakes',    icon: Activity,       label: 'Quakes',   color: '#FFD700' },
  { id: 'cosmic',    icon: Telescope,      label: 'Cosmic',   color: '#8B5CF6' },
  { id: 'solar',     icon: Sun,            label: 'Planets',  color: '#FFD700' },
  { id: 'moon',      icon: Moon,           label: 'Moon',     color: '#C8D6E5' },
  { id: 'mars',      icon: Orbit,          label: 'Mars',     color: '#FF6B35' },
  { id: 'unknown',   icon: Eye,            label: 'Unknown',  color: '#39FF14' },
  { id: 'intel',     icon: Newspaper,      label: 'Intel',    color: '#00D4FF' },
  { id: 'library',   icon: BookMarked,     label: 'Library',  color: '#FFD700' },
  { id: 'anomalies', icon: AlertTriangle,  label: 'Anomalies', color: '#FF3B3B' },
]

export default function Sidebar({ activePage, onNavigate, anomalyCount = 0 }) {
  return (
    <div style={{
      width: 72,
      height: '100vh',
      background: 'rgba(10,10,20,0.95)',
      backdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingTop: 16,
      paddingBottom: 16,
      gap: 4,
      zIndex: 10,
      flexShrink: 0,
      overflowY: 'auto',
    }}>
      {/* Logo */}
      <div style={{
        width: 44, height: 44,
        borderRadius: 10,
        background: 'linear-gradient(135deg, #00D4FF22, #8B5CF622)',
        border: '1px solid rgba(0,212,255,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 12,
        flexShrink: 0,
        boxShadow: '0 0 12px rgba(0,212,255,0.1)',
      }}>
        <span style={{ fontSize: 18, fontWeight: 700, color: '#00D4FF', fontFamily: 'Space Grotesk, sans-serif' }}>A</span>
      </div>

      {NAV_ITEMS.map(({ id, icon: Icon, label, color }) => {
        const isActive = activePage === id
        const showBadge = id === 'anomalies' && anomalyCount > 0
        return (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            title={label}
            style={{
              width: 52, height: 48,
              borderRadius: 12,
              border: isActive ? `1px solid ${color}44` : '1px solid transparent',
              background: isActive ? `${color}18` : 'transparent',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 2,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              color: isActive ? color : 'rgba(255,255,255,0.4)',
              flexShrink: 0,
              boxShadow: isActive ? `0 0 10px ${color}20` : 'none',
              position: 'relative',
            }}
            onMouseEnter={e => {
              if (!isActive) {
                e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
                e.currentTarget.style.color = 'rgba(255,255,255,0.8)'
              }
            }}
            onMouseLeave={e => {
              if (!isActive) {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.color = 'rgba(255,255,255,0.4)'
              }
            }}
          >
            <Icon size={18} />
            <span style={{ fontSize: 8, fontWeight: 500, letterSpacing: '0.05em' }}>{label}</span>
            {showBadge && (
              <div style={{
                position: 'absolute', top: 4, right: 4,
                minWidth: 14, height: 14, borderRadius: 7,
                background: '#FF3B3B', fontSize: 8, fontWeight: 700,
                color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '0 2px',
              }}>
                {anomalyCount > 9 ? '9+' : anomalyCount}
              </div>
            )}
          </button>
        )
      })}

      {/* Bottom ATLAS label */}
      <div style={{ marginTop: 'auto', paddingBottom: 8, flexShrink: 0 }}>
        <span style={{
          fontSize: 8, color: 'rgba(255,255,255,0.2)',
          fontFamily: 'Space Grotesk, sans-serif',
          letterSpacing: '0.15em', textTransform: 'uppercase',
          writingMode: 'vertical-rl',
        }}>ATLAS v2</span>
      </div>
    </div>
  )
}
