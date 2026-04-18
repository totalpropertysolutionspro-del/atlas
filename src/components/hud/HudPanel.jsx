import React from 'react'

/**
 * Frosted-glass HUD panel with optional corner brackets and a header strip.
 * Pure presentational — no data.
 */
export default function HudPanel({
  title,
  subtitle,
  hot = false,
  bracket = true,
  actions,
  className = '',
  style,
  headStyle,
  bodyStyle,
  children,
}) {
  const cls = [
    'hud-panel',
    bracket && 'hud-panel--bracket',
    hot && 'hud-panel--hot',
    className,
  ].filter(Boolean).join(' ')

  return (
    <div className={cls} style={style}>
      {bracket && <>
        <span className="br-tr" />
        <span className="br-bl" />
      </>}
      {(title || actions) && (
        <div className="hud-panel-head" style={headStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <span className="dot" />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
            {subtitle && <span style={{ color: 'var(--hud-text-faint)', marginLeft: 8, letterSpacing: '0.1em' }}>{subtitle}</span>}
          </div>
          {actions && <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{actions}</div>}
        </div>
      )}
      <div style={{ padding: 12, ...bodyStyle }}>
        {children}
      </div>
    </div>
  )
}
