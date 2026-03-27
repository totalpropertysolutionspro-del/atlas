import { Globe, Radio, Activity, Telescope, Eye, Newspaper, Moon, Orbit, BookMarked, Sun } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'globe',   icon: Globe,       label: 'Globe',   color: '#00D4FF' },
  { id: 'live',    icon: Radio,       label: 'Live',    color: '#FF3B3B' },
  { id: 'quakes',  icon: Activity,    label: 'Quakes',  color: '#FFD700' },
  { id: 'cosmic',  icon: Telescope,   label: 'Cosmic',  color: '#8B5CF6' },
  { id: 'solar',   icon: Sun,         label: 'Planets', color: '#FFD700' },
  { id: 'moon',    icon: Moon,        label: 'Moon',    color: '#C8D6E5' },
  { id: 'mars',    icon: Orbit,       label: 'Mars',    color: '#FF6B35' },
  { id: 'unknown', icon: Eye,         label: 'UAP',     color: '#39FF14' },
  { id: 'intel',   icon: Newspaper,   label: 'Intel',   color: '#00D4FF' },
  { id: 'library', icon: BookMarked,  label: 'Library', color: '#FFD700' },
]

export default function BottomNav({ activePage, onNavigate }) {
  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      height: 60,
      background: 'rgba(10,10,20,0.97)',
      backdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(255,255,255,0.08)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-around',
      zIndex: 50,
    }}>
      {NAV_ITEMS.map(({ id, icon: Icon, label, color }) => {
        const isActive = activePage === id
        return (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            style={{
              flex: 1, height: '100%',
              background: 'transparent', border: 'none',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 2,
              cursor: 'pointer',
              color: isActive ? color : 'rgba(255,255,255,0.35)',
              transition: 'color 0.2s',
            }}
          >
            <Icon size={16} />
            <span style={{ fontSize: 8, fontWeight: 500 }}>{label}</span>
          </button>
        )
      })}
    </div>
  )
}
