import { useState, useEffect, useRef } from 'react'

const UAP_FACTS = [
  "In 2004, USS Nimitz pilots tracked a Tic-Tac shaped object for 5 minutes — it had no wings, exhaust, or visible propulsion. Cmdr. Fravor watched it accelerate from a hover to beyond radar range instantly.",
  "The 2017 NYT exposé revealed the Pentagon's classified AATIP program had been secretly running since 2007 with $22 million in black-budget funding — without Congressional knowledge.",
  "In 1952, UFOs flew over the White House on two consecutive weekends. The Air Force scrambled jets but the objects outmaneuvered every intercept attempt. CIA Director Walter Smith convened a classified review.",
  "The Rendlesham Forest incident (1980): USAF Sgt Jim Penniston reportedly touched a landed craft and received binary code telepathically. Decades later it was decoded as geographic coordinates.",
  "Brazil's Operation Saucer (1977) documented 2,000+ encounters in the Amazon. Locals called it 'Chupa-chupa' — objects emitting beams that caused physical burns, witnessed by hundreds over 3 months.",
  "Cmdr. David Fravor testified to Congress he observed a 40-ft Tic-Tac with no flight surfaces that instantly accelerated from sea level to 80,000 feet — a feat no known aircraft can perform.",
  "The Phoenix Lights (1997) were witnessed by an estimated 10,000+ people across Nevada and Arizona including Governor Fife Symington III, who publicly mocked reports — then admitted years later he saw it too.",
  "Japan's Defense Ministry issued official UAP response guidelines to its military in 2020, including photography protocols and reporting chains — one of the first modern nations to do so officially.",
  "The Belgian UFO wave (1989–1990): 2,600+ sightings of large triangular craft. F-16s radar-locked onto objects that instantly changed altitude by 1,000 meters. Belgium's Air Force held press conferences confirming the events.",
  "The DNI's 2021 UAP report acknowledged 144 incidents. Only 1 was explained. The other 143 remain officially unexplained in US government records.",
  "Former Senate Majority Leader Harry Reid confirmed he secured classified briefings on UAPs and stated the US government has been withholding critical data from Congress for decades.",
  "The Westall encounter (1966): 200+ Melbourne school students and teachers watched a disc land in a paddock. Government officials arrived within hours, collected evidence, and warned witnesses to stay silent.",
  "NASA's 2023 UAP Independent Study concluded that existing data is insufficient and recommended declassified satellite imagery and AI pattern recognition as next steps.",
  "The 'Gimbal' UAP video shows an object rotating against the wind at 25,000 feet. Aviation experts state no known aircraft can rotate this way while maintaining stable forward flight.",
  "Travis Walton (1975) vanished for 5 days after a beam of light struck him in Arizona's Apache-Sitgreaves forest. All 6 co-workers passed polygraph tests. He reappeared with no memory of the time.",
  "Chile's CEFAA is one of the world's most credible UAP investigation units, staffed by military pilots. They have concluded many encounters involve craft of genuinely unknown origin.",
  "David Grusch — a decorated intelligence official — testified under oath to Congress in 2023 that the US government possesses 'non-human biologics' from crash retrieval programs outside Congressional oversight.",
  "The UAP Disclosure Act of 2024 mandated transfer of all crash retrieval materials to the National Archives within 300 days, overriding Presidential classification authority — modeled after the JFK Records Act.",
  "USS Theodore Roosevelt pilots reported UAP encounters on near-daily basis during 2014–2015 deployments. Lt. Ryan Graves stated objects could reach 30,000 ft then instantly drop to ocean surface.",
  "Astronaut Gordon Cooper reported witnessing a UFO land at Edwards AFB in 1957 and filed an official report. It was immediately classified. He spoke openly about it until his death in 2004.",
  "The Office of the DNI confirmed in 2024 that 'Immaculate Constellation' — a classified UAP surveillance and retrieval program — exists, based on reporting by The Debrief and multiple whistleblowers.",
  "Sen. Kirsten Gillibrand co-authored the UAP Disclosure Act citing 'credible testimony' from intelligence whistleblowers about legacy retrieval programs running outside any known oversight mechanism.",
  "The Betty & Barney Hill case (1961): Under separate hypnosis, both described identical star maps. Astronomer Marjorie Fish later matched Betty's drawing to the Zeta Reticuli binary star system.",
  "Between 2019–2023, US Navy pilots reported UAP encounters on 'almost a daily basis' according to Lt. Ryan Graves in sworn Congressional testimony — yet only a fraction were ever officially reported.",
  "Project Blue Book (1952–1969) investigated 12,618 UFO sightings. The Air Force's own records show 701 remain officially unexplained — and that number has never been revised.",
  "The Condon Report (1969) recommended closing Project Blue Book. Later analysis revealed 30% of its 'explained' cases actually lacked sufficient data to reach any conclusion.",
  "In 2025, Rep. Anna Paulina Luna referenced a compartmented program called 'The Book of Enoch' in classified hearings, alleging it involves non-human intelligence contact protocols in US custody.",
  "Harvard astronomer Dr. Avi Loeb's Galileo Project retrieved 850 metallic spherules from the Pacific Ocean linked to an interstellar meteor — with alloy compositions not matching any known terrestrial or solar source.",
  "The 'GoFast' UAP video was analyzed by physicists who calculated the object was traveling at over 3,600 mph just above the ocean surface with zero sonic boom — physically impossible for conventional aircraft.",
  "The Belgian Air Force confirmed that during the 1989–1990 wave, radar showed objects executing 7,500 mph directional changes and instant stops from high speed — violating every known aerodynamic principle.",
  "Over 800 UAP incidents have been formally catalogued by AARO (All-domain Anomaly Resolution Office) since the official military reporting program launched in 2021.",
  "The term 'UAP' replaced 'UFO' in all official US government documents specifically to reduce stigma and encourage military personnel to report encounters without career risk.",
]

// Different alien types with different walk speeds and vertical positions
const ALIEN_CONFIGS = [
  { emoji: '👽', speed: 8,  bottomOffset: 120, size: 32, label: 'classic'  },
  { emoji: '🛸', emoji2: '👾', speed: 12, bottomOffset: 140, size: 28, label: 'invader' },
  { emoji: '👽', speed: 6,  bottomOffset: 100, size: 36, label: 'big'      },
]

export default function EasterEggs() {
  const [walkers,   setWalkers]   = useState([])      // walking aliens
  const [ufo,       setUfo]       = useState(false)
  const [rocket,    setRocket]    = useState(null)
  const [watermark, setWatermark] = useState(null)
  const [toast,     setToast]     = useState(null)

  const ufoTimer       = useRef(null)
  const rocketTimer    = useRef(null)
  const watermarkTimer = useRef(null)
  const toastTimer     = useRef(null)
  const walkerTimer    = useRef(null)
  const lastFactIdx    = useRef(-1)
  const walkerIdRef    = useRef(0)

  const getRandomFact = () => {
    let idx
    do { idx = Math.floor(Math.random() * UAP_FACTS.length) }
    while (idx === lastFactIdx.current)
    lastFactIdx.current = idx
    return UAP_FACTS[idx]
  }

  const handleAlienClick = (id) => {
    clearTimeout(toastTimer.current)
    setToast(getRandomFact())
    toastTimer.current = setTimeout(() => setToast(null), 9000)
    setWalkers(prev => prev.filter(w => w.id !== id))
  }

  const spawnWalker = () => {
    const config = ALIEN_CONFIGS[Math.floor(Math.random() * ALIEN_CONFIGS.length)]
    const id = ++walkerIdRef.current
    const duration = config.speed + Math.random() * 4  // seconds

    setWalkers(prev => [...prev, { id, ...config, duration, key: id }])

    // Remove walker after it finishes walking
    setTimeout(() => {
      setWalkers(prev => prev.filter(w => w.id !== id))
    }, (duration + 0.5) * 1000)
  }

  const scheduleWalker = () => {
    const delay = 25000 + Math.random() * 20000
    walkerTimer.current = setTimeout(() => {
      spawnWalker()
      scheduleWalker()
    }, delay)
  }

  const scheduleUfo = () => {
    ufoTimer.current = setTimeout(() => {
      setUfo(true)
      setTimeout(() => setUfo(false), 7000)
      scheduleUfo()
    }, 60000 + Math.random() * 20000)
  }

  const scheduleRocket = () => {
    rocketTimer.current = setTimeout(() => {
      const left = `${20 + Math.random() * 60}%`
      setRocket({ left })
      setTimeout(() => setRocket(null), 4500)
      scheduleRocket()
    }, 90000 + Math.random() * 30000)
  }

  const scheduleWatermark = () => {
    watermarkTimer.current = setTimeout(() => {
      const x = 15 + Math.random() * 65
      const y = 15 + Math.random() * 65
      setWatermark({ x, y })
      setTimeout(() => setWatermark(null), 9000)
      scheduleWatermark()
    }, 50000 + Math.random() * 60000)
  }

  useEffect(() => {
    scheduleWalker()
    scheduleUfo()
    scheduleRocket()
    scheduleWatermark()
    return () => {
      clearTimeout(walkerTimer.current)
      clearTimeout(ufoTimer.current)
      clearTimeout(rocketTimer.current)
      clearTimeout(watermarkTimer.current)
      clearTimeout(toastTimer.current)
    }
  }, [])

  return (
    <>
      {/* Alien face watermark — very faint background */}
      {watermark && (
        <div style={{
          position: 'fixed',
          left: `${watermark.x}%`,
          top: `${watermark.y}%`,
          fontSize: 200,
          zIndex: 1,
          pointerEvents: 'none',
          userSelect: 'none',
          animation: 'watermark-fade 9s ease forwards',
          filter: 'grayscale(1) brightness(0.15) sepia(1) hue-rotate(100deg)',
          transform: 'translate(-50%, -50%)',
        }}>👽</div>
      )}

      {/* Walking aliens — march across the bottom */}
      {walkers.map(walker => (
        <div
          key={walker.key}
          onClick={() => handleAlienClick(walker.id)}
          title="Click me..."
          style={{
            position: 'fixed',
            bottom: walker.bottomOffset,
            left: '-70px',
            zIndex: 9998,
            cursor: 'pointer',
            userSelect: 'none',
            animation: `alien-march ${walker.duration}s linear forwards`,
            filter: 'drop-shadow(0 0 14px rgba(57,255,20,0.9))',
          }}
        >
          <div style={{
            fontSize: walker.size,
            animation: `alien-bob ${0.5 + Math.random() * 0.3}s ease-in-out infinite`,
          }}>
            {walker.emoji}
          </div>
        </div>
      ))}

      {/* UFO flyby — wavy bezier curve path */}
      {ufo && (
        <div style={{
          position: 'fixed',
          fontSize: 30,
          zIndex: 9998,
          animation: 'ufo-bezier 7s ease-in-out forwards',
          pointerEvents: 'none',
          userSelect: 'none',
          filter: 'drop-shadow(0 0 14px rgba(0,212,255,0.9))',
        }}>🛸</div>
      )}

      {/* Rocket launch from bottom */}
      {rocket && (
        <div style={{
          position: 'fixed',
          bottom: -60,
          left: rocket.left,
          fontSize: 28,
          zIndex: 9998,
          animation: 'rocket-launch 4.5s ease-in forwards',
          pointerEvents: 'none',
          userSelect: 'none',
          filter: 'drop-shadow(0 0 10px rgba(255,165,0,0.9))',
          transform: 'translateX(-50%)',
        }}>🚀</div>
      )}

      {/* Fact toast */}
      {toast && (
        <div
          onClick={() => setToast(null)}
          style={{
            position: 'fixed',
            bottom: 80,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(5,5,14,0.98)',
            border: '1px solid rgba(57,255,20,0.5)',
            borderRadius: 12,
            padding: '16px 20px',
            maxWidth: 480,
            width: 'calc(100vw - 120px)',
            zIndex: 9999,
            fontSize: 13,
            color: '#fff',
            lineHeight: 1.75,
            backdropFilter: 'blur(20px)',
            boxShadow: '0 0 30px rgba(57,255,20,0.2), 0 8px 40px rgba(0,0,0,0.7)',
            cursor: 'pointer',
            animation: 'float-in 0.3s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 18 }}>👽</span>
            <span style={{ fontSize: 9, color: '#39FF14', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 700 }}>
              UAP Intelligence Brief
            </span>
            <span style={{ marginLeft: 'auto', fontSize: 9, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.05em' }}>tap to dismiss</span>
          </div>
          <div style={{ color: 'rgba(255,255,255,0.88)', fontSize: 13 }}>{toast}</div>
        </div>
      )}
    </>
  )
}
