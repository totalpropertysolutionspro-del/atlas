import { useState, useEffect, useRef, useCallback } from 'react'
import { AlertTriangle, X, ChevronUp, ChevronDown, Bell, BellOff, RefreshCw, Zap, Eye, Atom, Link2, Footprints } from 'lucide-react'
import { analyzeData } from '../utils/anomalyDetector'
import { memLocal } from '../utils/memoryStore'

const SEVERITY_CONFIG = {
  critical: { color: '#FF3B3B', bg: 'rgba(255,59,59,0.12)', border: 'rgba(255,59,59,0.4)', pulse: true, label: 'CRITICAL' },
  high:     { color: '#FF6B35', bg: 'rgba(255,107,53,0.10)', border: 'rgba(255,107,53,0.35)', pulse: false, label: 'HIGH' },
  medium:   { color: '#FFD700', bg: 'rgba(255,215,0,0.08)',  border: 'rgba(255,215,0,0.3)',   pulse: false, label: 'MEDIUM' },
  low:      { color: '#00D4FF', bg: 'rgba(0,212,255,0.07)',  border: 'rgba(0,212,255,0.25)',  pulse: false, label: 'LOW' },
}

const TYPE_ICONS = {
  earthquake_cluster:          Zap,
  earthquake_major:            Zap,
  earthquake_nuclear_proximity: Atom,
  space_weather_alert:         AlertTriangle,
  uap_pattern:                 Eye,
  cryptid_pattern:             Footprints,
  correlation:                 Link2,
}

// Inject CSS once
const STYLE_ID = 'anomaly-panel-styles'
if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
  const s = document.createElement('style')
  s.id = STYLE_ID
  s.textContent = `
    @keyframes anomalyCriticalPulse {
      0%,100% { box-shadow: 0 0 0 0 rgba(255,59,59,0.4); }
      50%      { box-shadow: 0 0 0 8px rgba(255,59,59,0); }
    }
    @keyframes anomalyBadgePulse {
      0%,100% { transform: scale(1); }
      50%      { transform: scale(1.15); }
    }
    @keyframes toastSlide {
      from { transform: translateY(-80px) translateX(-50%); opacity: 0; }
      to   { transform: translateY(0)    translateX(-50%); opacity: 1; }
    }
  `
  document.head.appendChild(s)
}

// Persist anomaly history in-memory (session-only)
const STORAGE_KEY = 'atlas_anomaly_history'
function loadHistory() {
  try { return JSON.parse(memLocal.get(STORAGE_KEY) || '[]') } catch { return [] }
}
function saveHistory(items) {
  try { memLocal.set(STORAGE_KEY, JSON.stringify(items.slice(0, 500))) } catch {}
}

export default function AnomalyPanel({ onLocate }) {
  const [expanded, setExpanded] = useState(false)
  const [anomalies, setAnomalies] = useState([])
  const [history, setHistory] = useState(loadHistory)
  const [toast, setToast] = useState(null)
  const [soundOn, setSoundOn] = useState(false)
  const [loading, setLoading] = useState(false)
  const prevCountRef = useRef(0)
  const audioCtxRef = useRef(null)

  const playAlert = useCallback(() => {
    if (!soundOn) return
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      const ctx = audioCtxRef.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.setValueAtTime(880, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3)
      gain.gain.setValueAtTime(0.15, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.5)
    } catch {}
  }, [soundOn])

  const runAnalysis = useCallback(async () => {
    setLoading(true)
    try {
      // Fetch earthquakes
      let earthquakes = []
      try {
        const res = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson')
        const data = await res.json()
        earthquakes = data.features.map(f => ({
          id: f.id,
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          mag: f.properties.mag,
          place: f.properties.place,
          depth: f.geometry.coordinates[2],
          time: f.properties.time,
        }))
      } catch {}

      // Fetch space weather (NOAA Planetary Kp)
      let spaceWeather = null
      try {
        const [kpRes, swRes] = await Promise.allSettled([
          fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'),
          fetch('https://services.swpc.noaa.gov/products/solar-wind/mag-7-day.json'),
        ])
        if (kpRes.status === 'fulfilled') {
          const kpData = await kpRes.value.json()
          const latest = kpData[kpData.length - 1]
          const kpIndex = latest ? parseFloat(latest[1]) : null
          let bz = null
          if (swRes.status === 'fulfilled') {
            const swData = await swRes.value.json()
            const latestSw = swData[swData.length - 1]
            bz = latestSw ? parseFloat(latestSw[3]) : null
          }
          spaceWeather = { kpIndex, bz, solarWindSpeed: null, solarFlares: [] }
        }
      } catch {}

      // Fetch solar wind speed
      try {
        const res = await fetch('https://services.swpc.noaa.gov/products/solar-wind/plasma-7-day.json')
        const data = await res.json()
        const latest = data[data.length - 1]
        if (latest && spaceWeather) spaceWeather.solarWindSpeed = parseFloat(latest[2])
        else if (latest) spaceWeather = { kpIndex: null, bz: null, solarWindSpeed: parseFloat(latest[2]), solarFlares: [] }
      } catch {}

      // UAP sightings (from local data)
      let uapSightings = []
      try {
        const m = await import('../data/uapSightings.js')
        uapSightings = m.UAP_SIGHTINGS || []
      } catch {}

      const detected = analyzeData(earthquakes, spaceWeather, uapSightings)
      setAnomalies(detected)

      // Add new ones to history
      setHistory(prev => {
        const newItems = detected.filter(a =>
          !prev.some(h => h.title === a.title && Math.abs(h.timestamp - a.timestamp) < 60 * 60 * 1000)
        )
        if (newItems.length > 0) {
          const updated = [...newItems, ...prev].slice(0, 500)
          saveHistory(updated)
          return updated
        }
        return prev
      })

      // Toast for new critical/high
      const critHigh = detected.filter(a => a.severity === 'critical' || a.severity === 'high')
      if (critHigh.length > prevCountRef.current && critHigh.length > 0) {
        const newest = critHigh[0]
        setToast(newest)
        playAlert()
        setTimeout(() => setToast(null), 6000)
      }
      prevCountRef.current = critHigh.length
    } catch {}
    setLoading(false)
  }, [playAlert])

  useEffect(() => {
    runAnalysis()
    const interval = setInterval(runAnalysis, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [runAnalysis])

  const critCount = anomalies.filter(a => a.severity === 'critical' || a.severity === 'high').length
  const totalCount = anomalies.length

  return (
    <>
      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed', top: 56, left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          background: 'rgba(10,10,20,0.97)',
          border: `1px solid ${SEVERITY_CONFIG[toast.severity]?.color || '#FF3B3B'}`,
          borderRadius: 12,
          padding: '12px 20px',
          maxWidth: 400,
          boxShadow: `0 0 32px ${SEVERITY_CONFIG[toast.severity]?.color || '#FF3B3B'}44`,
          animation: 'toastSlide 0.4s ease',
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <AlertTriangle size={18} color={SEVERITY_CONFIG[toast.severity]?.color} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: SEVERITY_CONFIG[toast.severity]?.color, marginBottom: 2 }}>
              {SEVERITY_CONFIG[toast.severity]?.label} ANOMALY DETECTED
            </div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', lineHeight: 1.4 }}>{toast.title}</div>
          </div>
          <button onClick={() => setToast(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', padding: 2 }}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Floating Panel */}
      <div style={{
        position: 'fixed',
        bottom: expanded ? 16 : 16,
        right: 16,
        zIndex: 1000,
        width: expanded ? 360 : 'auto',
        maxHeight: expanded ? '70vh' : 'auto',
        display: 'flex', flexDirection: 'column',
        background: 'rgba(10,10,20,0.95)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 14,
        overflow: 'hidden',
        boxShadow: critCount > 0 ? '0 0 24px rgba(255,59,59,0.2)' : '0 8px 32px rgba(0,0,0,0.5)',
        transition: 'width 0.3s ease, max-height 0.3s ease',
      }}>

        {/* Header */}
        <button
          onClick={() => setExpanded(v => !v)}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px',
            background: 'none', border: 'none', cursor: 'pointer',
            borderBottom: expanded ? '1px solid rgba(255,255,255,0.06)' : 'none',
            width: '100%', textAlign: 'left',
          }}
        >
          {/* Badge */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <AlertTriangle size={18} color={critCount > 0 ? '#FF3B3B' : 'rgba(255,255,255,0.5)'} />
            {totalCount > 0 && (
              <div style={{
                position: 'absolute', top: -6, right: -8,
                minWidth: 16, height: 16, borderRadius: 8,
                background: critCount > 0 ? '#FF3B3B' : '#FFD700',
                fontSize: 9, fontWeight: 700, color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '0 3px',
                animation: critCount > 0 ? 'anomalyBadgePulse 2s ease-in-out infinite' : 'none',
              }}>
                {totalCount > 99 ? '99+' : totalCount}
              </div>
            )}
          </div>

          {expanded && (
            <span style={{ flex: 1, fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.8)', letterSpacing: '0.08em' }}>
              ANOMALY DETECTOR
            </span>
          )}

          {expanded && (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button
                onClick={e => { e.stopPropagation(); runAnalysis() }}
                title="Refresh"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', padding: 2 }}
              >
                <RefreshCw size={13} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
              </button>
              <button
                onClick={e => { e.stopPropagation(); setSoundOn(v => !v) }}
                title={soundOn ? 'Mute alerts' : 'Enable alert sound'}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: soundOn ? '#00D4FF' : 'rgba(255,255,255,0.3)', padding: 2 }}
              >
                {soundOn ? <Bell size={13} /> : <BellOff size={13} />}
              </button>
              {expanded ? <ChevronDown size={14} color="rgba(255,255,255,0.4)" /> : <ChevronUp size={14} color="rgba(255,255,255,0.4)" />}
            </div>
          )}

          {!expanded && (
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', whiteSpace: 'nowrap', paddingRight: 4 }}>
              {critCount > 0 ? `${critCount} alert${critCount > 1 ? 's' : ''}` : `${totalCount} anomal${totalCount === 1 ? 'y' : 'ies'}`}
            </span>
          )}
        </button>

        {/* Anomaly list */}
        {expanded && (
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {loading && anomalies.length === 0 && (
              <div style={{ padding: 20, textAlign: 'center', color: 'rgba(255,255,255,0.35)', fontSize: 12 }}>
                Analyzing data streams...
              </div>
            )}

            {!loading && anomalies.length === 0 && (
              <div style={{ padding: 20, textAlign: 'center', color: 'rgba(255,255,255,0.35)', fontSize: 12 }}>
                No anomalies detected. All systems nominal.
              </div>
            )}

            {anomalies.map(anomaly => {
              const cfg = SEVERITY_CONFIG[anomaly.severity] || SEVERITY_CONFIG.low
              const Icon = TYPE_ICONS[anomaly.type] || AlertTriangle
              return (
                <div
                  key={anomaly.id}
                  onClick={() => onLocate && anomaly.location && onLocate(anomaly)}
                  style={{
                    padding: '12px 14px',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    background: cfg.bg,
                    cursor: anomaly.location ? 'pointer' : 'default',
                    transition: 'background 0.15s',
                    animation: cfg.pulse ? 'anomalyCriticalPulse 2s ease-in-out infinite' : 'none',
                  }}
                  onMouseEnter={e => { if (anomaly.location) e.currentTarget.style.background = cfg.bg.replace(')', ', 0.18)').replace('rgba', 'rgba') }}
                  onMouseLeave={e => { e.currentTarget.style.background = cfg.bg }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                      background: `${cfg.color}22`,
                      border: `1px solid ${cfg.border}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      marginTop: 1,
                    }}>
                      <Icon size={14} color={cfg.color} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                        <span style={{
                          fontSize: 9, fontWeight: 700, color: cfg.color,
                          background: `${cfg.color}18`, border: `1px solid ${cfg.border}`,
                          padding: '1px 5px', borderRadius: 4, letterSpacing: '0.08em',
                        }}>
                          {cfg.label}
                        </span>
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)' }}>
                          {new Date(anomaly.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.9)', marginBottom: 4, lineHeight: 1.3 }}>
                        {anomaly.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>
                        {anomaly.description.slice(0, 140)}{anomaly.description.length > 140 ? '...' : ''}
                      </div>
                      {anomaly.location && (
                        <div style={{ fontSize: 10, color: cfg.color, marginTop: 5, opacity: 0.7 }}>
                          Tap to locate on globe →
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Footer */}
        {expanded && (
          <div style={{
            padding: '8px 14px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            fontSize: 10, color: 'rgba(255,255,255,0.25)',
            display: 'flex', justifyContent: 'space-between',
          }}>
            <span>Auto-refresh: 5 min</span>
            <span>{history.length} in history</span>
          </div>
        )}
      </div>
    </>
  )
}
