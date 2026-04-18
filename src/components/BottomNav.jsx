import { Globe, Satellite, Sun, Activity, Telescope, Eye, Newspaper, Moon, Orbit, BookMarked, Radio, Zap } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'globe',   icon: Globe,      label: 'GLOBE'   },
  { id: 'iss',     icon: Satellite,  label: 'ISS'     },
  { id: 'swx',     icon: Sun,        label: 'SPACE WX'},
  { id: 'intel',   icon: Newspaper,  label: 'INTEL'   },
  { id: 'quakes',  icon: Activity,   label: 'SEISMIC' },
  { id: 'cosmic',  icon: Telescope,  label: 'COSMIC'  },
  { id: 'solar',   icon: Zap,        label: 'SOLAR'   },
  { id: 'moon',    icon: Moon,       label: 'MOON'    },
  { id: 'mars',    icon: Orbit,      label: 'MARS'    },
  { id: 'unknown', icon: Eye,        label: 'UAP'     },
  { id: 'live',    icon: Radio,      label: 'LIVE'    },
  { id: 'library', icon: BookMarked, label: 'LIB'     },
]

export default function BottomNav({ activePage, onNavigate }) {
  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      height: 60,
      background: 'linear-gradient(180deg, rgba(3,5,9,0.6), rgba(3,5,9,0.98))',
      backdropFilter: 'blur(20px)',
      borderTop: '1px solid var(--hud-line)',
      display: 'flex', alignItems: 'stretch', justifyContent: 'stretch',
      zIndex: 50,
    }}>
      {NAV_ITEMS.map(({ id, icon: Icon, label }) => {
        const isActive = activePage === id
        return (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={isActive ? 'is-on' : ''}
            style={{
              flex: 1, height: '100%',
              background: isActive ? 'linear-gradient(180deg, rgba(0,229,255,0.18), rgba(0,229,255,0.04))' : 'transparent',
              border: 'none',
              borderRight: '1px solid var(--hud-line)',
              borderTop: isActive ? '1px solid var(--hud-cyan)' : '1px solid transparent',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 3,
              cursor: 'pointer',
              color: isActive ? 'var(--hud-cyan)' : 'var(--hud-text-dim)',
              fontFamily: 'var(--hud-font-display)',
              letterSpacing: '0.2em',
              transition: 'color 140ms, background 140ms',
            }}
            onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = 'var(--hud-text)' }}
            onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = 'var(--hud-text-dim)' }}
          >
            <Icon size={15} strokeWidth={1.6} />
            <span style={{ fontSize: 8, fontWeight: 500 }}>{label}</span>
          </button>
        )
      })}
    </div>
  )
}
