import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './components/Sidebar'
import BottomNav from './components/BottomNav'
import StarBackground from './components/StarBackground'
import EasterEggs from './components/EasterEggs'
import GlobePage from './pages/GlobePage'
import LiveFeedsPage from './pages/LiveFeedsPage'
import EarthquakesPage from './pages/EarthquakesPage'
import CosmicPage from './pages/CosmicPage'
import MoonPage from './pages/MoonPage'
import MarsPage from './pages/MarsPage'
import UnknownPage from './pages/UnknownPage'
import WorldIntelPage from './pages/WorldIntelPage'
import LibraryPage from './pages/LibraryPage'

export default function App() {
  const [activePage, setActivePage] = useState('globe')
  const [globeFocusEvent, setGlobeFocusEvent] = useState(null)
  const [scanLine, setScanLine] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setScanLine(false), 2500)
    return () => clearTimeout(t)
  }, [])

  const handleNavigate = (page) => setActivePage(page)

  const handleFocusOnGlobe = (event) => {
    setGlobeFocusEvent(event)
    setActivePage('globe')
  }

  const renderPage = () => {
    switch (activePage) {
      case 'globe':   return <GlobePage focusEvent={globeFocusEvent} onClearFocus={() => setGlobeFocusEvent(null)} />
      case 'live':    return <LiveFeedsPage />
      case 'quakes':  return <EarthquakesPage onFocusGlobe={handleFocusOnGlobe} />
      case 'cosmic':  return <CosmicPage />
      case 'moon':    return <MoonPage />
      case 'mars':    return <MarsPage />
      case 'unknown': return <UnknownPage onFocusGlobe={handleFocusOnGlobe} />
      case 'intel':   return <WorldIntelPage />
      case 'library': return <LibraryPage />
      default:        return <GlobePage />
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: '#0a0a0f', position: 'relative' }}>
      <StarBackground />
      <EasterEggs />
      {/* Global scan line on first app load */}
      {scanLine && <div className="scan-line" style={{ position: 'fixed', zIndex: 9990, top: 0 }} />}

      <Sidebar activePage={activePage} onNavigate={handleNavigate} />

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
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

      {/* Bottom nav — mobile */}
      <BottomNav activePage={activePage} onNavigate={handleNavigate} />
    </div>
  )
}
