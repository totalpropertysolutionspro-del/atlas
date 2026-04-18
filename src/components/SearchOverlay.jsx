import { useState, useEffect, useRef } from 'react'
import { Search, X, MapPin, Activity, Globe, BookOpen, Newspaper } from 'lucide-react'
import { memLocal } from '../utils/memoryStore'

// Pages for quick navigation
const PAGES = [
  { label: '🌍 Globe',       page: 'globe'   },
  { label: '📡 Live Feeds',  page: 'live'    },
  { label: '🌋 Earthquakes', page: 'quakes'  },
  { label: '🔭 Cosmic',      page: 'cosmic'  },
  { label: '🌙 Moon',        page: 'moon'    },
  { label: '🔴 Mars',        page: 'mars'    },
  { label: '☀️ Solar System', page: 'solar'   },
  { label: '👁 UAP / Unknown', page: 'unknown' },
  { label: '📰 World Intel', page: 'intel'   },
  { label: '📚 Library',     page: 'library' },
]

const RESEARCH_KEY = 'atlas_research_notes'

export default function SearchOverlay({ onNavigate, onClose }) {
  const [query, setQuery]     = useState('')
  const [uapResults, setUapResults] = useState([])
  const [noteResults, setNoteResults] = useState([])
  const [libraryResults, setLibraryResults] = useState([])
  const [pageResults, setPageResults] = useState([])
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  // Search across ALL content
  useEffect(() => {
    if (query.trim().length < 2) {
      setUapResults([])
      setNoteResults([])
      setLibraryResults([])
      setPageResults([])
      return
    }
    const q = query.toLowerCase()

    // Search pages
    setPageResults(PAGES.filter(p => p.label.toLowerCase().includes(q)))

    // Search UAP sightings
    import('../data/uapSightings.js').then(m => {
      setUapResults((m.UAP_SIGHTINGS || [])
        .filter(s =>
          s.location?.toLowerCase().includes(q) ||
          s.description?.toLowerCase().includes(q) ||
          s.type?.toLowerCase().includes(q) ||
          s.shape?.toLowerCase().includes(q)
        )
        .slice(0, 4)
      )
    }).catch(() => {})

    // Search research notes
    try {
      const notes = JSON.parse(memLocal.get(RESEARCH_KEY) || '[]')
      setNoteResults(notes
        .filter(n =>
          n.title?.toLowerCase().includes(q) ||
          n.body?.toLowerCase().includes(q) ||
          n.tags?.some(t => t.toLowerCase().includes(q))
        )
        .slice(0, 3)
      )
    } catch { setNoteResults([]) }

    // Search saved library articles
    try {
      const saved = JSON.parse(memLocal.get('atlas_bookmarks') || '[]')
      setLibraryResults(saved
        .filter(a =>
          a.title?.toLowerCase().includes(q) ||
          a.source?.toLowerCase().includes(q) ||
          a.snippet?.toLowerCase().includes(q)
        )
        .slice(0, 3)
      )
    } catch { setLibraryResults([]) }
  }, [query])

  const hasResults = uapResults.length > 0 || noteResults.length > 0 || libraryResults.length > 0 || pageResults.length > 0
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
            placeholder="Search everything — pages, articles, notes, sightings..."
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
                {/* Page matches */}
                {pageResults.length > 0 && (
                  <>
                    <div style={{ padding: '10px 20px 4px', fontSize: 10, color: 'rgba(0,212,255,0.6)', letterSpacing: '0.12em' }}>PAGES</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '4px 20px 12px' }}>
                      {pageResults.map(p => (
                        <button key={p.page} onClick={() => { onNavigate(p.page); onClose() }} style={{
                          padding: '6px 14px', background: 'rgba(0,212,255,0.07)', border: '1px solid rgba(0,212,255,0.18)',
                          borderRadius: 20, color: '#00D4FF', fontSize: 12, cursor: 'pointer',
                        }}>{p.label}</button>
                      ))}
                    </div>
                  </>
                )}

                {/* Saved articles from Library */}
                {libraryResults.length > 0 && (
                  <>
                    <div style={{ padding: '10px 20px 4px', fontSize: 10, color: 'rgba(255,215,0,0.6)', letterSpacing: '0.12em' }}>
                      LIBRARY — {libraryResults.length} MATCH{libraryResults.length !== 1 ? 'ES' : ''}
                    </div>
                    {libraryResults.map((a, i) => (
                      <div key={i} onClick={() => { onNavigate('library'); onClose() }} style={{
                        padding: '10px 20px', cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'flex-start',
                        borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.1s',
                      }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,215,0,0.04)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <Newspaper size={13} color="#FFD700" style={{ flexShrink: 0, marginTop: 3 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', marginBottom: 2 }}>{a.title}</div>
                          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)' }}>{a.source}</div>
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {/* Research notes */}
                {noteResults.length > 0 && (
                  <>
                    <div style={{ padding: '10px 20px 4px', fontSize: 10, color: 'rgba(139,92,246,0.6)', letterSpacing: '0.12em' }}>
                      RESEARCH NOTES — {noteResults.length} MATCH{noteResults.length !== 1 ? 'ES' : ''}
                    </div>
                    {noteResults.map((n, i) => (
                      <div key={i} onClick={() => { onNavigate('unknown'); onClose() }} style={{
                        padding: '10px 20px', cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'flex-start',
                        borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.1s',
                      }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,92,246,0.04)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <BookOpen size={13} color="#8B5CF6" style={{ flexShrink: 0, marginTop: 3 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', marginBottom: 2 }}>{n.title}</div>
                          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {n.body?.slice(0, 80)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {/* UAP sightings */}
                {uapResults.length > 0 && (
                  <>
                    <div style={{ padding: '10px 20px 4px', fontSize: 10, color: 'rgba(57,255,20,0.6)', letterSpacing: '0.12em' }}>
                      UAP SIGHTINGS — {uapResults.length} MATCH{uapResults.length !== 1 ? 'ES' : ''}
                    </div>
                    {uapResults.map(s => (
                      <div
                        key={s.id}
                        onClick={() => { onNavigate('globe'); onClose() }}
                        style={{
                          padding: '10px 20px', cursor: 'pointer',
                          display: 'flex', gap: 12, alignItems: 'flex-start',
                          borderBottom: '1px solid rgba(255,255,255,0.03)',
                          transition: 'background 0.1s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(57,255,20,0.05)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <MapPin size={13} color="#39FF14" style={{ flexShrink: 0, marginTop: 3 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', marginBottom: 2 }}>{s.location}</div>
                          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {s.description}
                          </div>
                          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                            <span style={{ fontSize: 9, color: 'rgba(57,255,20,0.6)', background: 'rgba(57,255,20,0.08)', padding: '1px 5px', borderRadius: 3 }}>{s.type}</span>
                            <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.2)', marginLeft: 'auto' }}>{s.date}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </>
            ) : (
              <div style={{ padding: '32px 20px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>
                No results for "{query}"
                <div style={{ fontSize: 11, marginTop: 8, color: 'rgba(255,255,255,0.18)' }}>
                  Search across pages, UAP sightings, saved articles, and research notes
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
