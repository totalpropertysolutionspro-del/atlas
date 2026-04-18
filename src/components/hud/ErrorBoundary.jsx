import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { err: null }
  }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(err, info) {
    if (typeof console !== 'undefined') console.error('[ATLAS] panel error:', err, info)
  }
  reset = () => this.setState({ err: null })
  render() {
    if (!this.state.err) return this.props.children
    return (
      <div className="hud-panel hud-panel--bracket hud-panel--hot" style={{ margin: 16, padding: 18, maxWidth: 620 }}>
        <span className="br-tr" /><span className="br-bl" />
        <div className="hud-eyebrow" style={{ color: 'var(--hud-amber)', marginBottom: 8 }}>SUBSYSTEM FAULT</div>
        <div className="hud-display" style={{ fontSize: 14, marginBottom: 12 }}>{this.props.label || 'COMPONENT ERROR'}</div>
        <div className="hud-mono" style={{ fontSize: 11, color: 'var(--hud-text-dim)', marginBottom: 12 }}>
          {String(this.state.err?.message || this.state.err || 'unknown').slice(0, 260)}
        </div>
        <button className="hud-btn" onClick={this.reset}>RETRY</button>
      </div>
    )
  }
}
