import { useState, useEffect, useRef } from 'react'

const UAP_FACTS = [
  "In 2021, the US government officially declassified UAP videos from Navy pilots — the first in US history.",
  "The 2004 Nimitz incident involved Navy pilots tracking a 'Tic-Tac' shaped object with no visible propulsion or exhaust.",
  "Brazil's Operation Saucer (1977) documented over 2,000 UAP cases in the Amazon region over 3 months.",
  "In 1952, UFOs flew over the White House. The Air Force scrambled jets to intercept, but they vanished.",
  "The Rendlesham Forest incident (1980) involved US Air Force personnel witnessing unexplained lights near an RAF base in England.",
  "Chile's CEFAA is one of the few government agencies that officially investigates UAP reports using military pilots.",
  "In 2023, a US congressional hearing featured former intelligence officials testifying about non-human intelligence programs.",
  "The Pentagon's AARO (All-domain Anomaly Resolution Office) tracks UAP reports and has catalogued hundreds of incidents.",
  "Harvard astronomer Avi Loeb launched the Galileo Project to scientifically search for signs of extraterrestrial technology.",
  "The 'Gimbal' UAP video shows an object rotating against the wind — no known aircraft can do this.",
  "Over 800 UAP incidents have been reported by US military personnel since the official reporting program launched.",
  "The term 'UAP' replaced 'UFO' in official government documents to reduce stigma and encourage reporting.",
]

const CORNERS = [
  { bottom: 100, left: 90 },
  { bottom: 100, right: 20 },
  { top: 80,    left: 90 },
  { top: 80,    right: 20 },
]

export default function EasterEggs() {
  const [alien, setAlien]   = useState(null)
  const [ufo, setUfo]       = useState(false)
  const [toast, setToast]   = useState(null)
  const alienTimer = useRef(null)
  const ufoTimer   = useRef(null)
  const toastTimer = useRef(null)

  const showAlien = () => {
    const corner = CORNERS[Math.floor(Math.random() * CORNERS.length)]
    setAlien({ ...corner, fading: false })
    setTimeout(() => setAlien(prev => prev ? { ...prev, fading: true } : null), 4000)
    setTimeout(() => setAlien(null), 5200)
  }

  const handleAlienClick = () => {
    const fact = UAP_FACTS[Math.floor(Math.random() * UAP_FACTS.length)]
    clearTimeout(toastTimer.current)
    setToast(fact)
    toastTimer.current = setTimeout(() => setToast(null), 5000)
    setAlien(null)
  }

  const scheduleAlien = () => {
    const delay = 30000 + Math.random() * 30000
    alienTimer.current = setTimeout(() => { showAlien(); scheduleAlien() }, delay)
  }

  const scheduleUfo = () => {
    ufoTimer.current = setTimeout(() => {
      setUfo(true)
      setTimeout(() => setUfo(false), 5000)
      scheduleUfo()
    }, 120000)
  }

  useEffect(() => {
    scheduleAlien()
    scheduleUfo()
    return () => {
      clearTimeout(alienTimer.current)
      clearTimeout(ufoTimer.current)
      clearTimeout(toastTimer.current)
    }
  }, [])

  return (
    <>
      {alien && (
        <div
          onClick={handleAlienClick}
          title="Click me..."
          style={{
            position: 'fixed',
            ...alien,
            fontSize: 30,
            cursor: 'pointer',
            zIndex: 9998,
            opacity: alien.fading ? 0 : 1,
            transition: alien.fading ? 'opacity 1.2s ease' : 'opacity 0.6s ease',
            filter: 'drop-shadow(0 0 10px rgba(57,255,20,0.7))',
            userSelect: 'none',
            animation: alien.fading ? 'none' : 'float-in 0.5s ease',
          }}
        >
          👽
        </div>
      )}

      {ufo && (
        <div style={{
          position: 'fixed',
          top: 14,
          fontSize: 26,
          zIndex: 9998,
          animation: 'ufo-fly 5s linear forwards',
          pointerEvents: 'none',
          userSelect: 'none',
          filter: 'drop-shadow(0 0 8px rgba(0,212,255,0.6))',
        }}>
          🛸
        </div>
      )}

      {toast && (
        <div
          onClick={() => setToast(null)}
          style={{
            position: 'fixed',
            bottom: 80,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(10,10,20,0.96)',
            border: '1px solid rgba(57,255,20,0.4)',
            borderRadius: 12,
            padding: '14px 20px',
            maxWidth: 420,
            width: 'calc(100vw - 120px)',
            zIndex: 9999,
            fontSize: 13,
            color: '#fff',
            lineHeight: 1.6,
            backdropFilter: 'blur(16px)',
            boxShadow: '0 0 24px rgba(57,255,20,0.15)',
            cursor: 'pointer',
            animation: 'float-in 0.3s ease',
          }}
        >
          <div style={{ fontSize: 10, color: '#39FF14', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8, fontWeight: 700 }}>
            👽 UAP Fact
          </div>
          {toast}
        </div>
      )}
    </>
  )
}
