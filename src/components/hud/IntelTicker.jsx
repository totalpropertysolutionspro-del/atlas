import { useEffect, useState } from 'react'
import { Radio } from 'lucide-react'
import { fetchIntel } from '../../utils/globalIntel'

/**
 * Horizontal scrolling news ticker — used under the globe.
 * Gracefully degrades to an idle marquee if feeds fail.
 */
export default function IntelTicker() {
  const [items, setItems] = useState([])
  const [err, setErr] = useState(null)

  useEffect(() => {
    let stop = false
    const load = () => fetchIntel({ query: 'world', max: 20 })
      .then(({ items }) => { if (!stop) { setItems(items); setErr(null) } })
      .catch(e => { if (!stop) setErr(e) })
    load()
    const iv = setInterval(load, 10 * 60 * 1000)
    return () => { stop = true; clearInterval(iv) }
  }, [])

  const display = items.length ? items : [
    { id: 'b1', title: 'Awaiting live intel stream…', source: 'ATLAS' },
  ]

  // Duplicate for seamless marquee loop
  const doubled = [...display, ...display]

  return (
    <div style={{
      height: 34,
      background: 'linear-gradient(90deg, rgba(3,5,9,0.95) 0%, rgba(3,5,9,0.55) 100%)',
      borderTop: '1px solid var(--hud-line)',
      borderBottom: '1px solid var(--hud-line)',
      display: 'flex', alignItems: 'center',
      position: 'relative',
    }}>
      <div style={{
        flexShrink: 0,
        padding: '0 12px',
        borderRight: '1px solid var(--hud-line)',
        fontFamily: 'var(--hud-font-display)',
        fontSize: 10, letterSpacing: '0.24em',
        color: err ? 'var(--hud-amber)' : 'var(--hud-cyan)',
        textTransform: 'uppercase',
        display: 'flex', alignItems: 'center', gap: 8,
        height: '100%',
      }}>
        <Radio size={12} />
        {err ? 'INTEL · DEGRADED' : 'INTEL · LIVE'}
      </div>
      <div className="hud-ticker" style={{ flex: 1 }}>
        <div className="hud-ticker-track" style={{ padding: '0 24px', alignItems: 'center' }}>
          {doubled.map((it, i) => (
            <a key={i} href={it.url || '#'} target="_blank" rel="noopener noreferrer"
               style={{
                 fontFamily: 'var(--hud-font-mono)', fontSize: 11,
                 color: 'var(--hud-text)', textDecoration: 'none',
                 display: 'inline-flex', alignItems: 'center', gap: 10,
               }}>
              <span style={{ color: 'var(--hud-cyan)', letterSpacing: '0.1em' }}>{(it.source || 'FEED').toUpperCase()}</span>
              <span style={{ color: 'var(--hud-text-dim)' }}>▸</span>
              <span>{it.title}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
