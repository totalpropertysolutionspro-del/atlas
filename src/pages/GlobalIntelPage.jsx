import { useEffect, useState } from 'react'
import { Newspaper, RefreshCw, ExternalLink, Globe2 } from 'lucide-react'
import HudPanel from '../components/hud/HudPanel'
import ErrorBoundary from '../components/hud/ErrorBoundary'
import { fetchIntel, INTEL_TOPICS } from '../utils/globalIntel'

export default function GlobalIntelPage() {
  const [topic, setTopic] = useState(INTEL_TOPICS[0])
  const [state, setState] = useState({ loading: true, error: null, items: [], source: null })

  const load = () => {
    setState(s => ({ ...s, loading: true }))
    fetchIntel({ query: topic.query, max: 30 })
      .then(({ source, items }) => setState({ loading: false, error: null, items, source }))
      .catch(err => setState({ loading: false, error: err, items: [], source: null }))
  }

  useEffect(() => { load() /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [topic])

  return (
    <ErrorBoundary label="GLOBAL INTEL">
      <div className="hud-bg hud-grid" style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div className="hud-eyebrow"><Newspaper size={11} style={{ display:'inline', marginRight: 6 }} />GDELT · OSINT · RSS</div>
            <div className="hud-display" style={{ fontSize: 26, marginTop: 4 }}>GLOBAL INTEL FEED</div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {INTEL_TOPICS.map(t => (
              <button key={t.id}
                className="hud-btn"
                aria-pressed={topic.id === t.id}
                onClick={() => setTopic(t)}>
                {t.label}
              </button>
            ))}
            <button className="hud-btn" onClick={load}><RefreshCw size={11} /></button>
          </div>
        </div>

        <HudPanel
          title={`INTEL STREAM · ${topic.label}`}
          actions={
            <span className="hud-chip" style={{ color: state.source === 'gdelt' ? 'var(--hud-green)' : 'var(--hud-amber)' }}>
              <Globe2 size={10} />
              {state.loading ? 'CONNECTING' : state.error ? 'OFFLINE' : `SOURCE · ${(state.source || 'rss').toUpperCase()}`}
            </span>
          }
          style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
          bodyStyle={{ padding: 0, flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
        >
          {state.loading && <div className="hud-readout-sub" style={{ padding: 20 }}>ESTABLISHING LINK…</div>}
          {state.error && !state.loading && (
            <div className="hud-readout-sub" style={{ padding: 20, color: 'var(--hud-amber)' }}>
              FEED UNAVAILABLE · {String(state.error?.message || state.error)}
            </div>
          )}
          {!state.loading && !state.error && state.items.length === 0 && (
            <div className="hud-readout-sub" style={{ padding: 20 }}>NO RECENT INTEL.</div>
          )}
          <div className="hud-scroll" style={{ flex: 1, padding: '4px 10px 10px' }}>
            {state.items.map((it, i) => (
              <a key={it.id || i} href={it.url} target="_blank" rel="noopener noreferrer"
                 style={{
                   display: 'grid', gridTemplateColumns: '72px 1fr auto', gap: 12,
                   padding: '10px 8px',
                   borderBottom: '1px solid var(--hud-line)',
                   textDecoration: 'none', color: 'inherit',
                   transition: 'background 160ms',
                 }}
                 onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,229,255,0.05)'}
                 onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div className="hud-readout-sub" style={{ fontSize: 9, alignSelf: 'start' }}>
                  {it.published ? it.published.slice(11, 16) + 'Z' : '--:--'}
                  <div style={{ color: 'var(--hud-cyan)', marginTop: 2 }}>
                    {it.published ? it.published.slice(0, 10) : ''}
                  </div>
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="hud-mono" style={{ fontSize: 12, color: 'var(--hud-text)', lineHeight: 1.5 }}>
                    {it.title}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <span className="hud-chip">{it.source}</span>
                    {it.country && <span className="hud-chip" style={{ color: 'var(--hud-amber)', borderColor: 'rgba(255,184,107,0.3)' }}>{it.country}</span>}
                  </div>
                </div>
                <ExternalLink size={13} color="var(--hud-text-dim)" style={{ alignSelf: 'center' }} />
              </a>
            ))}
          </div>
        </HudPanel>
      </div>
    </ErrorBoundary>
  )
}
