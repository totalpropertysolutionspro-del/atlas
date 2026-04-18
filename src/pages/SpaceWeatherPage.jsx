import { useEffect, useState } from 'react'
import { AlertTriangle, Sun, Wind, Zap, Compass, RefreshCw } from 'lucide-react'
import HudPanel from '../components/hud/HudPanel'
import ErrorBoundary from '../components/hud/ErrorBoundary'
import { fetchKpIndex, fetchKpForecast, fetchSolarWind, fetchSolarMag, fetchAlerts, alertKind, kpSeverity } from '../utils/spaceWeather'

function useAsync(fn, deps = []) {
  const [state, set] = useState({ loading: true, data: null, error: null })
  useEffect(() => {
    let cancelled = false
    set(s => ({ ...s, loading: true }))
    Promise.resolve().then(fn)
      .then(data => !cancelled && set({ loading: false, data, error: null }))
      .catch(err => !cancelled && set({ loading: false, data: null, error: err }))
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return state
}

function KpGauge({ kp }) {
  const val = isFinite(kp) ? Math.max(0, Math.min(9, kp)) : 0
  const sev = kpSeverity(val)
  const pct = val / 9
  const circ = 2 * Math.PI * 68
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <svg width="160" height="160" viewBox="0 0 160 160" style={{ flexShrink: 0 }}>
        <defs>
          <linearGradient id="kpg" x1="0" x2="1">
            <stop offset="0%"  stopColor="var(--hud-green)" />
            <stop offset="55%" stopColor="var(--hud-amber)" />
            <stop offset="100%" stopColor="var(--hud-red)" />
          </linearGradient>
        </defs>
        <circle cx="80" cy="80" r="68" stroke="var(--hud-line)" strokeWidth="2" fill="none" />
        <circle cx="80" cy="80" r="68" stroke="url(#kpg)" strokeWidth="6" fill="none"
          strokeDasharray={`${circ * pct} ${circ}`}
          transform="rotate(-90 80 80)"
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 6px var(--hud-cyan))' }}
        />
        <text x="80" y="76" textAnchor="middle" fill="var(--hud-text)"
          style={{ font: '700 34px var(--hud-font-mono)' }}>
          {val.toFixed(1)}
        </text>
        <text x="80" y="96" textAnchor="middle" fill="var(--hud-text-dim)"
          style={{ font: '10px var(--hud-font-display)', letterSpacing: '0.22em' }}>
          KP INDEX
        </text>
      </svg>
      <div>
        <div className="hud-eyebrow">GEOMAGNETIC</div>
        <div className="hud-display" style={{ fontSize: 20, color: sev.color, marginTop: 4 }}>{sev.label}</div>
        <div className="hud-readout-sub" style={{ marginTop: 10 }}>KP ≥ 5  →  G1+ STORM</div>
        <div className="hud-readout-sub">KP ≥ 7  →  SEVERE / AURORAL EXPANSION</div>
      </div>
    </div>
  )
}

function StatBlock({ label, value, unit, accent = 'var(--hud-cyan)', loading }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div className="hud-label">{label}</div>
      <div className="hud-readout" style={{ color: accent, minHeight: 28 }}>
        {loading ? '—' : value}
        {!loading && unit && <span className="hud-readout-sub" style={{ marginLeft: 6, color: 'var(--hud-text-dim)' }}>{unit}</span>}
      </div>
    </div>
  )
}

export default function SpaceWeatherPage() {
  const [refreshKey, setRefreshKey] = useState(0)
  const kp = useAsync(fetchKpIndex, [refreshKey])
  const forecast = useAsync(fetchKpForecast, [refreshKey])
  const wind = useAsync(fetchSolarWind, [refreshKey])
  const mag = useAsync(fetchSolarMag, [refreshKey])
  const alerts = useAsync(() => fetchAlerts(10), [refreshKey])

  const latestKp = kp.data?.[kp.data.length - 1]?.kp ?? null
  const sev = latestKp != null ? kpSeverity(latestKp) : { color: 'var(--hud-cyan)', label: '—' }

  return (
    <ErrorBoundary label="SPACE WEATHER">
      <div className="hud-bg hud-grid" style={{ padding: 20, overflowY: 'auto', flex: 1, position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div>
            <div className="hud-eyebrow"><Sun size={11} style={{ display: 'inline', marginRight: 6 }} />NOAA · SWPC</div>
            <div className="hud-display" style={{ fontSize: 26, marginTop: 4 }}>SPACE WEATHER / OPS</div>
          </div>
          <button className="hud-btn" onClick={() => setRefreshKey(k => k + 1)}>
            <RefreshCw size={12} /> REFRESH
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>

          <HudPanel title="GEOMAGNETIC / KP" actions={<span className="hud-chip" style={{ color: sev.color, borderColor: sev.color }}>{sev.label}</span>}>
            <KpGauge kp={latestKp ?? 0} />
            <div className="hud-divider" style={{ margin: '16px 0 10px' }} />
            <div className="hud-label" style={{ marginBottom: 8 }}>LAST 24 H · 3-H CADENCE</div>
            <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end', height: 80 }}>
              {(kp.data || []).slice(-24).map((d, i) => {
                const h = Math.max(3, (d.kp / 9) * 78)
                const c = kpSeverity(d.kp).color
                return <div key={i} style={{ flex: 1, height: h, background: c, opacity: 0.85, borderRadius: 1 }} title={`Kp ${d.kp}`} />
              })}
            </div>
          </HudPanel>

          <HudPanel title="SOLAR WIND">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <StatBlock label="SPEED"     value={wind.data?.speed?.toFixed(0) ?? '—'}    unit="km/s" loading={wind.loading} accent="var(--hud-cyan)" />
              <StatBlock label="DENSITY"   value={wind.data?.density?.toFixed(1) ?? '—'}  unit="p/cm³" loading={wind.loading} />
              <StatBlock label="TEMP"      value={wind.data?.temp ? (wind.data.temp / 1000).toFixed(0) : '—'} unit="kK" loading={wind.loading} />
              <StatBlock label="BZ"        value={mag.data?.bz?.toFixed(1) ?? '—'}        unit="nT" loading={mag.loading} accent={mag.data?.bz < -5 ? 'var(--hud-amber)' : 'var(--hud-cyan)'} />
              <StatBlock label="BT"        value={mag.data?.bt?.toFixed(1) ?? '—'}        unit="nT" loading={mag.loading} />
              <StatBlock label="SAMPLE"    value={wind.data?.time ? new Date(wind.data.time).toISOString().slice(11, 19) : '—'} unit="UTC" loading={wind.loading} />
            </div>
          </HudPanel>

          <HudPanel title="KP FORECAST (NEXT 3 D)" style={{ minWidth: 280 }}>
            {forecast.data?.length ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(56px,1fr))', gap: 6 }}>
                {forecast.data.slice(0, 24).map((d, i) => {
                  const c = kpSeverity(d.kp).color
                  return (
                    <div key={i} style={{ border: '1px solid var(--hud-line)', padding: 8, textAlign: 'center' }}>
                      <div className="hud-readout-sub" style={{ fontSize: 9 }}>
                        {new Date(d.time).toISOString().slice(5, 13).replace('T',' ')}
                      </div>
                      <div className="hud-mono" style={{ color: c, fontSize: 16, marginTop: 4 }}>{d.kp.toFixed(1)}</div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="hud-readout-sub" style={{ textAlign: 'center', padding: 10 }}>
                {forecast.loading ? 'LOADING FORECAST…' : 'FORECAST UNAVAILABLE'}
              </div>
            )}
          </HudPanel>

          <HudPanel title="NOAA SPACE WX ALERTS" hot>
            {alerts.loading && <div className="hud-readout-sub">LOADING…</div>}
            {alerts.error && <div className="hud-readout-sub" style={{ color: 'var(--hud-amber)' }}>FEED DEGRADED</div>}
            {!alerts.loading && (alerts.data || []).length === 0 && <div className="hud-readout-sub">NO ACTIVE ALERTS</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 340 }} className="hud-scroll">
              {(alerts.data || []).map((a, i) => (
                <div key={i} style={{ borderLeft: '2px solid var(--hud-amber)', paddingLeft: 10 }}>
                  <div className="hud-eyebrow" style={{ color: 'var(--hud-amber)' }}>
                    <AlertTriangle size={10} style={{ display:'inline', marginRight: 4 }} />
                    {alertKind(a.message)} · {a.productId}
                  </div>
                  <div className="hud-mono" style={{ fontSize: 11, color: 'var(--hud-text)', marginTop: 4, whiteSpace: 'pre-wrap', maxHeight: 96, overflow: 'hidden' }}>
                    {a.message.slice(0, 380)}{a.message.length > 380 ? '…' : ''}
                  </div>
                  <div className="hud-readout-sub" style={{ marginTop: 3, fontSize: 9 }}>{a.time}</div>
                </div>
              ))}
            </div>
          </HudPanel>

          <HudPanel title="GLOSSARY" style={{ gridColumn: 'span 1' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Glossary icon={<Compass size={10} />} term="KP INDEX" def="0–9 scale of global geomagnetic disturbance. ≥5 = G1 storm, ≥7 = G3+." />
              <Glossary icon={<Wind size={10} />}    term="BZ"       def="Southward IMF component. Negative values open Earth's magnetosphere." />
              <Glossary icon={<Zap size={10} />}     term="CME"      def="Coronal mass ejection — billion-ton plasma blob hurled from the Sun." />
            </div>
          </HudPanel>

        </div>
      </div>
    </ErrorBoundary>
  )
}

function Glossary({ icon, term, def }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      <span style={{ color: 'var(--hud-cyan)', marginTop: 3 }}>{icon}</span>
      <div>
        <span className="hud-display" style={{ fontSize: 10 }}>{term}</span>
        <div className="hud-mono" style={{ fontSize: 11, color: 'var(--hud-text-dim)', marginTop: 2 }}>{def}</div>
      </div>
    </div>
  )
}
