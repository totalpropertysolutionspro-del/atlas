import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search } from 'lucide-react'
import BottomNav from './components/BottomNav'
import StarBackground from './components/StarBackground'
import EasterEggs from './components/EasterEggs'
import SearchOverlay from './components/SearchOverlay'
import AnomalyPanel from './components/AnomalyPanel'
import LayerToggleSidebar from './components/LayerToggleSidebar'
import BootSequence from './components/hud/BootSequence'
import StatusBar from './components/hud/StatusBar'
import ErrorBoundary from './components/hud/ErrorBoundary'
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
import SpaceWeatherPage from './pages/SpaceWeatherPage'
import ISSTrackerPage from './pages/ISSTrackerPage'
import GlobalIntelPage from './pages/GlobalIntelPage'
import { getInitialLayers, LAYER_CONFIG } from './config/layers'

export default function App() {
  const [booting, setBooting] = useState(() => {
    try { return !sessionStorage.getItem('atlas-booted') } catch { return true }
  })
  const [activePage, setActivePage] = useState('globe')
  const [globeFocusEvent, setGlobeFocusEvent] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [anomalyMarkers] = useState([])
  const [layers, setLayers] = useState(getInitialLayers)
  const [sourceStatus, setSourceStatus] = useState({
    usgs: 'idle', swpc: 'idle', iss: 'idle', gdelt: 'idle', celestrak: 'idle',
  })

  const handleBootDone = () => {
    setBooting(false)
    try { sessionStorage.setItem('atlas-booted', '1') } catch {}
  }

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

  // Lightweight source heartbeat; updates the StatusBar.
  useEffect(() => {
    if (booting) return
    let cancelled = false
    const ping = async () => {
      const checks = [
        ['usgs',      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_day.geojson'],
        ['swpc',      'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'],
        ['iss',       'https://api.wheretheiss.at/v1/satellites/25544'],
        ['celestrak', 'https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE'],
      ]
      const results = await Promise.allSettled(checks.map(([, url]) =>
        fetch(url, { signal: AbortSignal.timeout(6000) }).then(r => r.ok)
      ))
      if (cancelled) return
      const next = {}
      checks.forEach(([k], i) => {
        const r = results[i]
        next[k] = (r.status === 'fulfilled' && r.value) ? 'live' : 'degraded'
      })
      setSourceStatus(s => ({ ...s, ...next, gdelt: 'live' }))
    }
    ping()
    const iv = setInterval(ping, 5 * 60 * 1000)
    return () => { cancelled = true; clearInterval(iv) }
  }, [booting])

  const handleNavigate = (page) => setActivePage(page)

  const handleFocusOnGlobe = (event) => {
    setGlobeFocusEvent(event)
    setActivePage('globe')
  }

  const handleAnomalyLocate = (anomaly) => {
    if (anomaly.location) {
      handleFocusOnGlobe({
        lat: anomaly.location.lat, lng: anomaly.location.lng,
        label: anomaly.title, type: 'anomaly',
        color: anomaly.severity === 'critical' ? '#ff3b6b' : '#ffb86b',
        description: anomaly.description, size: 0.8,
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

  const isGlobe = activePage === 'globe'

  const statusSources = [
    { key: 'usgs',      label: 'USGS',       status: sourceStatus.usgs },
    { key: 'swpc',      label: 'NOAA SWPC',  status: sourceStatus.swpc },
    { key: 'iss',       label: 'ISS',        status: sourceStatus.iss },
    { key: 'celestrak', label: 'CELESTRAK',  status: sourceStatus.celestrak },
    { key: 'gdelt',     label: 'GDELT',      status: sourceStatus.gdelt },
  ]

  const renderPage = () => {
    switch (activePage) {
      case 'globe':     return <GlobePage focusEvent={globeFocusEvent} onClearFocus={() => setGlobeFocusEvent(null)} anomalyMarkers={anomalyMarkers} layers={layers} onToggleLayer={toggleLayer} />
      case 'iss':       return <ISSTrackerPage />
      case 'swx':       return <SpaceWeatherPage />
      case 'intel':     return <GlobalIntelPage />
      case 'quakes':    return <EarthquakesPage onFocusGlobe={handleFocusOnGlobe} />
      case 'cosmic':    return <CosmicPage />
      case 'moon':      return <MoonPage />
      case 'mars':      return <MarsPage />
      case 'unknown':   return <UnknownPage onFocusGlobe={handleFocusOnGlobe} />
      case 'solar':     return <SolarSystemPage />
      case 'live':      return <LiveFeedsPage />
      case 'library':   return <LibraryPage />
      case 'anomalies': return <AnomalyLogPage onFocusGlobe={handleFocusOnGlobe} />
      case 'world':     return <WorldIntelPage />
      default:          return <GlobePage anomalyMarkers={anomalyMarkers} layers={layers} onToggleLayer={toggleLayer} />
    }
  }

  if (booting) return <BootSequence onDone={handleBootDone} />

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--hud-bg)', position: 'relative' }}>
      <StarBackground />
      <EasterEggs />
      <StatusBar sources={statusSources} />

      {isGlobe ? (
        <div style={{ position: 'absolute', inset: 0, top: 30 }}>
          <ErrorBoundary label="GLOBE">{renderPage()}</ErrorBoundary>
        </div>
      ) : (
        <div style={{
          position: 'absolute',
          inset: 0,
          top: 30,
          paddingBottom: 60,
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}>
          <div style={{
            height: 42, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
            padding: '0 16px', gap: 10,
            borderBottom: '1px solid var(--hud-line)',
            background: 'linear-gradient(180deg, rgba(3,5,9,0.9), rgba(3,5,9,0.65))',
            backdropFilter: 'blur(12px)',
          }}>
            <span className="hud-eyebrow" style={{ marginRight: 'auto' }}>
              ATLAS · OPS / {activePage.toUpperCase()}
            </span>
            <button onClick={() => setSearchOpen(true)} className="hud-btn" style={{ padding: '6px 12px' }}>
              <Search size={12} /> SEARCH
              <span style={{ fontSize: 9, color: 'var(--hud-text-faint)', marginLeft: 4 }}>⌘K</span>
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
              <ErrorBoundary label={activePage.toUpperCase()}>
                {renderPage()}
              </ErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {isGlobe && <LayerToggleSidebar layers={layers} onToggle={toggleLayer} />}

      <BottomNav activePage={activePage} onNavigate={handleNavigate} />

      <AnomalyPanel onLocate={handleAnomalyLocate} />

      {searchOpen && (
        <SearchOverlay
          onNavigate={(page) => { handleNavigate(page); setSearchOpen(false) }}
          onClose={() => setSearchOpen(false)}
        />
      )}
    </div>
  )
}
