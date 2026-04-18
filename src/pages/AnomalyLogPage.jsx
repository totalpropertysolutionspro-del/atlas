import { useState, useEffect } from 'react'
import { AlertTriangle, Search, Trash2, Zap, Eye, Atom, Link2, Footprints, Filter } from 'lucide-react'
import { memLocal } from '../utils/memoryStore'

const STORAGE_KEY = 'atlas_anomaly_history'

const SEVERITY_CONFIG = {
  critical: { color: '#FF3B3B', label: 'CRITICAL' },
  high:     { color: '#FF6B35', label: 'HIGH' },
  medium:   { color: '#FFD700', label: 'MEDIUM' },
  low:      { color: '#00D4FF', label: 'LOW' },
}

const TYPE_LABELS = {
  earthquake_cluster:           'EQ Cluster',
  earthquake_major:             'Major EQ',
  earthquake_nuclear_proximity: 'EQ + Nuclear',
  space_weather_alert:          'Space Weather',
  uap_pattern:                  'UAP Pattern',
  cryptid_pattern:              'Cryptid',
  correlation:                  'Correlation',
}

const TYPE_ICONS = {
  earthquake_cluster:           Zap,
  earthquake_major:             Zap,
  earthquake_nuclear_proximity: Atom,
  space_weather_alert:          AlertTriangle,
  uap_pattern:                  Eye,
  cryptid_pattern:              Footprints,
  correlation:                  Link2,
}

function loadHistory() {
  try { return JSON.parse(memLocal.get(STORAGE_KEY) || '[]') } catch { return [] }
}

export default function AnomalyLogPage({ onFocusGlobe }) {
  const [history, setHistory] = useState(loadHistory)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterSeverity, setFilterSeverity] = useState('all')
  const [selected, setSelected] = useState(null)

  // Refresh from storage
  useEffect(() => {
    const interval = setInterval(() => setHistory(loadHistory()), 10000)
    return () => clearInterval(interval)
  }, [])

  const clearHistory = () => {
    if (window.confirm('Clear all anomaly history?')) {
      memLocal.remove(STORAGE_KEY)
      setHistory([])
    }
  }

  const types = ['all', ...new Set(history.map(h => h.type))]
  const severities = ['all', 'critical', 'high', 'medium', 'low']

  const filtered = history.filter(a => {
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.description.toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === 'all' || a.type === filterType
    const matchSev = filterSeverity === 'all' || a.severity === filterSeverity
    return matchSearch && matchType && matchSev
  })

  const stats = {
    total: history.length,
    critical: history.filter(a => a.severity === 'critical').length,
    high: history.filter(a => a.severity === 'high').length,
    correlations: history.filter(a => a.type === 'correlation').length,
  }

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '20px 20px 80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'rgba(255,59,59,0.15)', border: '1px solid rgba(255,59,59,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <AlertTriangle size={18} color="#FF3B3B" />
        </div>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>Anomaly Log</h1>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
            {history.length} total events detected
          </p>
        </div>
        <button
          onClick={clearHistory}
          style={{
            marginLeft: 'auto', background: 'rgba(255,59,59,0.1)',
            border: '1px solid rgba(255,59,59,0.25)', borderRadius: 8,
            padding: '6px 12px', color: '#FF3B3B', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6, fontSize: 12,
          }}
        >
          <Trash2 size={13} /> Clear Log
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { label: 'Total Events', value: stats.total, color: '#00D4FF' },
          { label: 'Critical', value: stats.critical, color: '#FF3B3B' },
          { label: 'High Priority', value: stats.high, color: '#FF6B35' },
          { label: 'Correlations', value: stats.correlations, color: '#8B5CF6' },
        ].map(s => (
          <div key={s.label} style={{
            flex: '1 1 120px',
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 10, padding: '10px 14px',
          }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search + Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{
          flex: 1, minWidth: 200,
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 8, padding: '0 12px',
        }}>
          <Search size={14} color="rgba(255,255,255,0.4)" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search anomalies..."
            style={{
              background: 'none', border: 'none', outline: 'none',
              color: '#fff', fontSize: 13, width: '100%', padding: '8px 0',
            }}
          />
        </div>
        <select
          value={filterSeverity}
          onChange={e => setFilterSeverity(e.target.value)}
          style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8, padding: '8px 12px', color: '#fff', fontSize: 12, cursor: 'pointer',
          }}
        >
          {severities.map(s => <option key={s} value={s} style={{ background: '#0a0a1e' }}>{s === 'all' ? 'All Severities' : s.toUpperCase()}</option>)}
        </select>
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8, padding: '8px 12px', color: '#fff', fontSize: 12, cursor: 'pointer',
          }}
        >
          {types.map(t => <option key={t} value={t} style={{ background: '#0a0a1e' }}>{t === 'all' ? 'All Types' : (TYPE_LABELS[t] || t)}</option>)}
        </select>
      </div>

      {/* Log entries */}
      {filtered.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 20px',
          color: 'rgba(255,255,255,0.3)', fontSize: 13,
        }}>
          {history.length === 0
            ? 'No anomalies recorded yet. The panel auto-detects and logs them.'
            : 'No anomalies match your filters.'}
        </div>
      ) : (
        <div style={{
          background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 12, overflow: 'hidden',
        }}>
          {filtered.map((anomaly, idx) => {
            const cfg = SEVERITY_CONFIG[anomaly.severity] || SEVERITY_CONFIG.low
            const Icon = TYPE_ICONS[anomaly.type] || AlertTriangle
            const isSelected = selected?.id === anomaly.id

            return (
              <div
                key={anomaly.id || idx}
                onClick={() => setSelected(isSelected ? null : anomaly)}
                style={{
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                  background: isSelected ? 'rgba(255,255,255,0.06)' : 'transparent',
                }}
                onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
                onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent' }}
              >
                {/* Summary row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px' }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                    background: `${cfg.color}18`, border: `1px solid ${cfg.color}44`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={15} color={cfg.color} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{
                        fontSize: 9, fontWeight: 700, color: cfg.color,
                        background: `${cfg.color}18`, border: `1px solid ${cfg.color}33`,
                        padding: '1px 5px', borderRadius: 4, letterSpacing: '0.07em',
                      }}>
                        {cfg.label}
                      </span>
                      <span style={{
                        fontSize: 9, color: 'rgba(255,255,255,0.3)',
                        background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)',
                        padding: '1px 5px', borderRadius: 4,
                      }}>
                        {TYPE_LABELS[anomaly.type] || anomaly.type}
                      </span>
                      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginLeft: 'auto' }}>
                        {new Date(anomaly.timestamp).toLocaleString([], {
                          month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>
                      {anomaly.title}
                    </div>
                  </div>
                </div>

                {/* Expanded detail */}
                {isSelected && (
                  <div style={{
                    padding: '0 16px 16px 60px',
                    borderTop: '1px solid rgba(255,255,255,0.04)',
                  }}>
                    <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, margin: '12px 0 10px' }}>
                      {anomaly.description}
                    </p>
                    {anomaly.nearbyFacility && (
                      <div style={{
                        fontSize: 11, color: '#FFD700', background: 'rgba(255,215,0,0.08)',
                        border: '1px solid rgba(255,215,0,0.2)', borderRadius: 6, padding: '6px 10px', marginBottom: 8,
                      }}>
                        Near: {anomaly.nearbyFacility.name} ({anomaly.nearbyFacility.state}) — {anomaly.nearbyFacility.note}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {anomaly.location && (
                        <button
                          onClick={e => { e.stopPropagation(); onFocusGlobe?.({ ...anomaly.location, type: 'area', label: anomaly.title, color: cfg.color }) }}
                          style={{
                            background: `${cfg.color}18`, border: `1px solid ${cfg.color}44`,
                            borderRadius: 6, padding: '5px 12px', color: cfg.color,
                            fontSize: 11, cursor: 'pointer', fontWeight: 600,
                          }}
                        >
                          View on Globe
                        </button>
                      )}
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', alignSelf: 'center' }}>
                        {anomaly.data?.length || 0} data point{anomaly.data?.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
