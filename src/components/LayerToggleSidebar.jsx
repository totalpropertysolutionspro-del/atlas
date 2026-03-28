import { useState } from 'react'
import { Menu, X, ExternalLink } from 'lucide-react'
import { LAYER_CONFIG } from '../config/layers'

export default function LayerToggleSidebar({ layers, onToggle }) {
  const [open, setOpen] = useState(true)

  return (
    <>
      {/* Hamburger toggle button — always visible */}
      <button
        onClick={() => setOpen(v => !v)}
        title={open ? 'Hide layers' : 'Show layers'}
        style={{
          position: 'fixed',
          left: open ? 172 : 8,
          top: 10,
          zIndex: 200,
          width: 32,
          height: 32,
          borderRadius: 8,
          background: 'rgba(10,10,20,0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(0,212,255,0.3)',
          color: '#00D4FF',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'left 0.25s ease',
          boxShadow: '0 0 12px rgba(0,212,255,0.15)',
        }}
      >
        {open ? <X size={15} /> : <Menu size={15} />}
      </button>

      {/* Sidebar panel */}
      <div
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          width: open ? 164 : 0,
          zIndex: 190,
          background: 'rgba(8,8,18,0.78)',
          backdropFilter: 'blur(24px)',
          borderRight: open ? '1px solid rgba(0,212,255,0.12)' : 'none',
          overflow: 'hidden',
          transition: 'width 0.25s ease',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{
          width: 164,
          padding: '14px 10px 14px 10px',
          display: 'flex',
          flexDirection: 'column',
          gap: 5,
          overflowY: 'auto',
          overflowX: 'hidden',
          height: '100%',
        }}>
          {/* Header */}
          <div style={{
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: '0.15em',
            color: 'rgba(0,212,255,0.5)',
            textTransform: 'uppercase',
            paddingBottom: 8,
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            marginBottom: 2,
            whiteSpace: 'nowrap',
          }}>
            LAYERS
          </div>

          {LAYER_CONFIG.map(({ key, label, color, icon: Icon, external }) => {
            const isOn = layers[key]
            const isExt = !!external
            return (
              <button
                key={key}
                onClick={() => {
                  if (isExt) { window.open(external, '_blank', 'noopener'); return }
                  onToggle(key)
                }}
                title={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 8px',
                  borderRadius: 8,
                  border: `1px solid ${isOn && !isExt ? `${color}44` : 'rgba(255,255,255,0.06)'}`,
                  background: isOn && !isExt ? `${color}14` : 'transparent',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  transition: 'all 0.18s',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = `${color}22` }}
                onMouseLeave={e => { e.currentTarget.style.background = isOn && !isExt ? `${color}14` : 'transparent' }}
              >
                {/* Icon container */}
                <div style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  background: isOn && !isExt ? `${color}28` : 'rgba(255,255,255,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Icon size={13} color={isOn || isExt ? color : 'rgba(255,255,255,0.3)'} />
                </div>

                {/* Label */}
                <span style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: isOn && !isExt ? color : 'rgba(255,255,255,0.5)',
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  transition: 'color 0.18s',
                }}>
                  {label}
                </span>

                {/* Toggle indicator */}
                {isExt ? (
                  <ExternalLink size={10} color="rgba(255,255,255,0.3)" />
                ) : (
                  <div style={{
                    width: 26,
                    height: 13,
                    borderRadius: 7,
                    background: isOn ? color : 'rgba(255,255,255,0.12)',
                    position: 'relative',
                    transition: 'background 0.18s',
                    flexShrink: 0,
                  }}>
                    <div style={{
                      width: 9,
                      height: 9,
                      borderRadius: '50%',
                      background: '#fff',
                      position: 'absolute',
                      top: 2,
                      left: isOn ? 15 : 2,
                      transition: 'left 0.18s',
                    }} />
                  </div>
                )}
              </button>
            )
          })}

          {/* Bottom label */}
          <div style={{ marginTop: 'auto', paddingTop: 16 }}>
            <div style={{
              fontSize: 8,
              color: 'rgba(255,255,255,0.15)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              textAlign: 'center',
            }}>
              ATLAS v2
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
