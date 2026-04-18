import { useEffect, useState } from 'react'

/**
 * A live connection-state bar, pinned to the top of the app.
 * Accepts a `sources` array of { key, label, status: 'live' | 'degraded' | 'down' | 'idle' }.
 */
export default function StatusBar({ sources = [] }) {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const fmt = (d) => d.toISOString().replace('T', ' ').replace(/\.\d+Z$/, 'Z')

  const dotClass = (status) => {
    if (status === 'live')     return 'hud-dot'
    if (status === 'degraded') return 'hud-dot hud-dot--amber'
    if (status === 'down')     return 'hud-dot hud-dot--red'
    return 'hud-dot hud-dot--dim'
  }

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0,
      zIndex: 200,
      height: 30,
      display: 'flex', alignItems: 'center',
      padding: '0 14px',
      background: 'linear-gradient(180deg, rgba(3,5,9,0.95), rgba(3,5,9,0.75))',
      borderBottom: '1px solid var(--hud-line)',
      backdropFilter: 'blur(12px)',
      fontFamily: 'var(--hud-font-mono)',
      fontSize: 10,
      letterSpacing: '0.14em',
      color: 'var(--hud-text-dim)',
      textTransform: 'uppercase',
      gap: 18,
      overflow: 'hidden',
    }}>
      <span style={{ color: 'var(--hud-cyan)', fontWeight: 600 }}>ATLAS</span>
      <span style={{ color: 'var(--hud-text-faint)' }}>v3.0 · OPS</span>
      <span style={{ flex: 1 }} />
      {sources.map(s => (
        <span key={s.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span className={dotClass(s.status)} />
          <span style={{ color: s.status === 'live' ? 'var(--hud-text)' : 'var(--hud-text-dim)' }}>{s.label}</span>
        </span>
      ))}
      <span style={{ color: 'var(--hud-text-faint)' }}>•</span>
      <span style={{ color: 'var(--hud-cyan)' }}>UTC {fmt(now)}</span>
    </div>
  )
}
