import { useState, useEffect, useRef } from 'react'
import { Search, X, MapPin, Activity, Globe } from 'lucide-react'

// Pages for quick navigation
const PAGES = [
  { label: '🌍 Globe',       page: 'globe'   },
  { label: '📡 Live Feeds',  page: 'live'    },
  { label: '🌋 Earthquakes', page: 'quakes'  },
  { label: '🔭 Cosmic',      page: 'cosmic'  },
  { label: '🌙 Moon',        page: 'moon'    },
  { label: '🔴 Mars',        page: 'mars'    },
  { label: '👁 UAP / Unknown', page: 'unknown' },
  { label: '📰 World Intel', page: 'intel'   },
  { label: '📚 Library',     page: 'library' },
]

export default function SearchOverlay({ onNavigate, onClose }) {
  const [query, setQuery]     = useState('')
  const [uapResults, setUapResults] = useState([])
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  // Search UAP sightings from local data on query change
  useEffect(() => {
    if (query.trim().length < 2) { setUapResults([]); return }
    import('../data/uapSightings.js').then(m => {
      const q = query.toLowerCase()
      const results = (m.UAP_SIGHTINGS || [])
        .filter(s =>
          s.location?.toLowerCase().includes(q) ||
          s.description?.toLowerCase().includes(q) ||
          s.type?.toLowerCase().includes(q) ||
          s.shape?.toLowerCase().includes(q)
        )
        .slice(0, 6)
      setUapResults(results)
    }).catch(() => {})
  }, [query])

  const hasResults = uapResults.length > 0
  const q = query.trim()

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.82)', zIndex: 9999,
        display: 'flex', justifyContent: 'center', paddingTop: 80,
        backdropFilter: 'blur(10px)',
        animation: 'float-in 0.15s ease',
        fontFamily: 'Space Grotesk, sans-serif',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '90%', maxWidth: 620,
          height: 'fit-content', maxHeight: '75vh',
          background: 'rgba(8,8,18,0.99)',
          border: '1px solid rgba(0,212,255,0.35)',
          borderRadius: 14, overflow: 'hidden',
          boxShadow: '0 0 60px rgba(0,212,255,0.15), 0 24px 80px rgba(0,0,0,0.9)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Search input */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          flexShrink: 0,
        }}>
          <Search size={18} color="#00D4FF" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search UAP sightings, locations, types..."
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              color: '#fff', fontSize: 16, fontFamily: 'Space Grotesk, sans-serif',
            }}
          />
          {q && (
            <button onClick={() => setQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', display: 'flex' }}>
              <X size={16} />
            </button>
          )}
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex', marginLeft: 4 }}>
            <X size={18} />
          </button>
        </div>

        {/* Quick navigation — shown when no query */}
        {!q && (
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.12em', marginBottom: 12 }}>
              JUMP TO PAGE
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {PAGES.map(item => (
                <button
                  key={item.page}
                  onClick={() => { onNavigate(item.page); onClose() }}
                  style={{
                    padding: '6px 14px',
                    background: 'rgba(0,212,255,0.07)',
                    border: '1px solid rgba(0,212,255,0.18)',
                    borderRadius: 20, color: 'rgba(0,212,255,0.85)',
                    fontSize: 12, cursor: 'pointer',
                    fontFamily: 'Space Grotesk, sans-serif',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,212,255,0.14)'; e.currentTarget.style.color = '#00D4FF' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,212,255,0.07)'; e.currentTarget.style.color = 'rgba(0,212,255,0.85)' }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {q && (
          <div style={{ overflow: 'auto', flex: 1 }}>
            {hasResults ? (
              <>
                <div style={{ padding: '10px 20px 4px', fontSize: 10, color: 'rgba(57,255,20,0.6)', letterSpacing: '0.12em' }}>
                  UAP SIGHTINGS — {uapResults.length} MATCH{uapResults.length !== 1 ? 'ES' : ''}
                </div>
                {uapResults.map(s => (
                  <div
                    key={s.id}
                    onClick={() => { onNavigate('globe'); onClose() }}
                    style={{
                      padding: '12px 20px', cursor: 'pointer',
                      display: 'flex', gap: 14, alignItems: 'flex-start',
                      borderBottom: '1px solid rgba(255,255,255,0.03)',
                      transition: 'background 0.1s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(57,255,20,0.05)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <MapPin size={14} color="#39FF14" style={{ flexShrink: 0, marginTop: 3 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', marginBottom: 3 }}>
                        {s.location}
                      </div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {s.description}
                      </div>
                      <div style={{ display: 'flex', gap: 10, marginTop: 5 }}>
                        <span style={{ fontSize: 10, color: 'rgba(57,255,20,0.6)', background: 'rgba(57,255,20,0.08)', padding: '1px 6px', borderRadius: 4 }}>{s.type}</span>
                        {s.shape && <span style={{ fontSize: 10, color: 'rgba(255,215,0,0.6)' }}>{s.shape}</span>}
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginLeft: 'auto' }}>{s.date}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Navigate to UAP page */}
                <div
                  onClick={() => { onNavigate('unknown'); onClose() }}
                  style={{
                    padding: '12px 20px', cursor: 'pointer',
                    display: 'flex', gap: 14, alignItems: 'center',
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    color: 'rgba(57,255,20,0.6)', fontSize: 12,
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(57,255,20,0.04)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <Globe size={13} />
                  View all UAP sightings →
                </div>
              </>
            ) : (
              <div style={{ padding: '32px 20px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>
                No sightings matching "{query}"
                <div style={{ fontSize: 11, marginTop: 8, color: 'rgba(255,255,255,0.18)' }}>
                  Try a location, type (Orb, Triangle…), or description keyword
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div style={{
          padding: '10px 20px', borderTop: '1px solid rgba(255,255,255,0.05)',
          display: 'flex', gap: 16, flexShrink: 0,
        }}>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.18)' }}>↵ navigate</span>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.18)' }}>ESC close</span>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.18)', marginLeft: 'auto' }}>⌘K to reopen</span>
        </div>
      </div>
    </div>
  )
}
