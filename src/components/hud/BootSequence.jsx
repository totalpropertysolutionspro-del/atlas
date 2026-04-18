import { useEffect, useState } from 'react'

const LINES = [
  { t: 50,    text: '> BOOT/ATLAS  v3.0.0', cls: '' },
  { t: 180,   text: '> LOADING CORE MODULES ............ OK', cls: 'ok' },
  { t: 360,   text: '> INITIALIZING 3D TERRAIN ENGINE .. OK', cls: 'ok' },
  { t: 520,   text: '> LINKING USGS SEISMIC FEED ....... OK', cls: 'ok' },
  { t: 680,   text: '> LINKING NOAA SWPC / SPACE WX .... OK', cls: 'ok' },
  { t: 820,   text: '> LINKING ISS TELEMETRY ........... OK', cls: 'ok' },
  { t: 960,   text: '> LINKING GDELT GLOBAL INTEL ...... OK', cls: 'ok' },
  { t: 1080,  text: '> LINKING CELESTRAK ORBITALS ...... OK', cls: 'ok' },
  { t: 1200,  text: '> HUD OVERLAY   CALIBRATED', cls: '' },
  { t: 1340,  text: '> SYSTEMS ONLINE — WELCOME, OPERATOR.', cls: 'ok' },
]

export default function BootSequence({ onDone }) {
  const [visible, setVisible] = useState(true)
  const [shown, setShown] = useState(0)
  const [fading, setFading] = useState(false)

  useEffect(() => {
    const timers = LINES.map((l, i) => setTimeout(() => setShown(i + 1), l.t))
    const fadeT = setTimeout(() => setFading(true), 1700)
    const doneT = setTimeout(() => { setVisible(false); onDone?.() }, 2200)
    return () => { timers.forEach(clearTimeout); clearTimeout(fadeT); clearTimeout(doneT) }
  }, [onDone])

  if (!visible) return null
  return (
    <div className={`hud-boot ${fading ? 'hud-boot-done' : ''}`}>
      <div className="hud-boot-arc" />
      <div className="hud-display" style={{ fontSize: 22, marginBottom: 8, color: 'var(--hud-cyan)' }}>
        A · T · L · A · S
      </div>
      <div className="hud-readout-sub" style={{ marginBottom: 18 }}>WORLD INTEL COMMAND CENTER</div>
      <div style={{ width: 360, maxWidth: '80vw', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {LINES.slice(0, shown).map((l, i) => (
          <div key={i} className={`bootline ${l.cls}`}>{l.text}</div>
        ))}
      </div>
    </div>
  )
}
