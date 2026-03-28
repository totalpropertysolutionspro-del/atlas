import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search } from 'lucide-react'
import BottomNav from './components/BottomNav'
import StarBackground from './components/StarBackground'
import EasterEggs from './components/EasterEggs'
import SearchOverlay from './components/SearchOverlay'
import AnomalyPanel from './components/AnomalyPanel'
import LayerToggleSidebar from './components/LayerToggleSidebar'
import GlobePage from './pages/GlobePage'
import LiveFeedsPage from './pages/LiveFeedsPage'
import EarthquakesPage from './pages/EarthquakesPage'
import CosmicPage from './pages/CosmicPage'
import MoonPage from './pages/MoonPage'
import MarsPage from './pages/MarsPage'
import UnknownPage from './pages/UnknownPage'
import WorldIntelPage from './pages/WorldIntelPage'
import LibraryPage from './pages/LibraryPage'
import SolarSystemPage from './pages/SolarSystemPage'
import AnomalyLogPage from './pages/AnomalyLogPage'
import { getInitialLayers, LAYER_CONFIG } from './config/layers'

export default function App() {
  const [activePage, setActivePage] = useState('globe')
  const [globeFocusEvent, setGlobeFocusEvent] = useState(null)
  const [scanLine, setScanLine] = useState(true)
  const [searchOpen, setSearchOpen] = useState(false)
  const [anomalies, setAnomalies] = useState([])
  const [anomalyMarkers, setAnomalyMarkers] = useState([])
  const [layers, setLayers] = useState(getInitialLayers)

  useEffect(() => {
    const t = setTimeout(() => setScanLine(false), 2500)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(v => !v)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleNavigate = (page) => setActivePage(page)

  const handleFocusOnGlobe = (event) => {
    setGlobeFocusEvent(event)
    setActivePage('globe')
  }

  const handleAnomalyLocate = (anomaly) => {
    if (anomaly.location) {
      handleFocusOnGlobe({
        lat: anomaly.location.lat,
        lng: anomaly.location.lng,
        label: anomaly.title,
        type: 'anomaly',
        color: anomaly.severity === 'critical' ? '#FF3B3B' : '#FF6B35',
        description: anomaly.description,
        size: 0.8,
      })
    }
  }

  const toggleLayer = (key) => {
    const cfg = LAYER_CONFIG.find(l => l.key === key)
    if (cfg?.external) {
      window.open(cfg.external, '_blank', 'noopener')
      return
    }
    setLayers(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const critHighCount = anomalies.filter(a => a.severity === 'critical' || a.severity === 'high').length
  const isGlobe = activePage === 'globe'

  const renderPage = () => {
    switch (activePage) {
      case 'globe':     return <GlobePage focusEvent={globeFocusEvent} onClearFocus={() => setGlobeFocusEvent(null)} anomalyMarkers={anomalyMarkers} layers={layers} onToggleLayer={toggleLayer} />
      case 'live':      return <LiveFeedsPage />
      case 'quakes':    return <EarthquakesPage onFocusGlobe={handleFocusOnGlobe} />
      case 'cosmic':    return <CosmicPage />
      case 'moon':      return <MoonPage />
      case 'mars':      return <MarsPage />
      case 'unknown':   return <UnknownPage onFocusGlobe={handleFocusOnGlobe} />
      case 'intel':     return <WorldIntelPage />
      case 'library':   return <LibraryPage />
      case 'solar':     return <SolarSystemPage />
      case 'anomalies': return <AnomalyLogPage onFocusGlobe={handleFocusOnGlobe} />
      default:          return <GlobePage anomalyMarkers={anomalyMarkers} layers={layers} onToggleLayer={toggleLayer} />
    }
  }

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#000008', position: 'relative' }}>
      <StarBackground />
      <EasterEggs />
      {scanLine && <div className="scan-line" style={{ position: 'fixed', zIndex: 9990, top: 0 }} />}

      {/* Globe page: fills full viewport. Other pages: use contained layout */}
      {isGlobe ? (
        renderPage()
      ) : (
        <div style={{
          position: 'absolute',
          inset: 0,
          paddingBottom: 60,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Top bar for non-globe pages */}
          <div style={{
            height: 44,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            padding: '0 16px',
            gap: 10,
            borderBottom: '1px solid rgba(255,255,255,0.04)',
            background: 'rgba(10,10,20,0.6)',
            backdropFilter: 'blur(12px)',
          }}>
            <span style={{
              fontSize: 11,
              color: 'rgba(255,255,255,0.2)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginRight: 'auto',
              paddingLeft: 4,
              fontFamily: 'Space Grotesk, sans-serif',
            }}>
              ATLAS v2
            </span>
            <button
              onClick={() => setSearchOpen(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'rgba(0,212,255,0.06)',
                border: '1px solid rgba(0,212,255,0.18)',
                borderRadius: 8, padding: '5px 12px',
                color: 'rgba(255,255,255,0.45)',
                cursor: 'pointer', fontSize: 12,
                fontFamily: 'Space Grotesk, sans-serif',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,212,255,0.12)'; e.currentTarget.style.color = '#00D4FF' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,212,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.45)' }}
            >
              <Search size={13} />
              <span>Search</span>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)', marginLeft: 4 }}>⌘K</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Layer toggle sidebar — only on globe */}
      {isGlobe && (
        <LayerToggleSidebar layers={layers} onToggle={toggleLayer} />
      )}

      {/* Bottom navigation — always visible */}
      <BottomNav activePage={activePage} onNavigate={handleNavigate} />

      {/* Anomaly detection panel */}
      <AnomalyPanel onLocate={handleAnomalyLocate} />

      {/* Global search overlay */}
      {searchOpen && (
        <SearchOverlay
          onNavigate={(page) => { handleNavigate(page); setSearchOpen(false) }}
          onClose={() => setSearchOpen(false)}
        />
      )}
    </div>
  )
}
