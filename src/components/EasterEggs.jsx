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

// CSS-based alien with walking legs
function WalkingAlien({ walker, onClick }) {
  const direction = walker.goRight ? 1 : -1
  const bodyColor = walker.color
  const eyeColor = walker.eyeColor

  return (
    <div
      onClick={onClick}
      title="Click me..."
      style={{
        position: 'fixed',
        bottom: walker.bottomOffset,
        [walker.goRight ? 'left' : 'right']: '-80px',
        zIndex: 9998,
        cursor: 'pointer',
        userSelect: 'none',
        animation: `${walker.goRight ? 'alien-march' : 'alien-march-left'} ${walker.duration}s ${walker.easing} forwards`,
        filter: `drop-shadow(0 0 18px ${bodyColor})`,
        transform: `scaleX(${direction})`,
      }}
    >
      <div style={{
        fontSize: walker.size,
        position: 'relative',
        animation: `alien-bounce ${0.4 + Math.random() * 0.3}s ease-in-out infinite`,
      }}>
        {/* Body */}
        <div style={{
          width: walker.size * 0.9,
          height: walker.size * 1.1,
          background: `radial-gradient(ellipse at 50% 30%, ${bodyColor}, ${bodyColor}88)`,
          borderRadius: '50% 50% 40% 40%',
          position: 'relative',
          margin: '0 auto',
        }}>
          {/* Eyes */}
          <div style={{
            position: 'absolute',
            top: '25%',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: walker.size * 0.12,
          }}>
            <div style={{
              width: walker.size * 0.22,
              height: walker.size * 0.28,
              background: eyeColor,
              borderRadius: '50%',
              boxShadow: `0 0 8px ${eyeColor}`,
              animation: `alien-blink ${3 + Math.random() * 4}s ease-in-out infinite`,
            }}>
              <div style={{
                width: walker.size * 0.09,
                height: walker.size * 0.09,
                background: '#000',
                borderRadius: '50%',
                position: 'absolute',
                top: '40%',
                left: '35%',
                animation: `alien-look ${2 + Math.random() * 3}s ease-in-out infinite`,
              }} />
            </div>
            <div style={{
              width: walker.size * 0.22,
              height: walker.size * 0.28,
              background: eyeColor,
              borderRadius: '50%',
              boxShadow: `0 0 8px ${eyeColor}`,
              animation: `alien-blink ${3 + Math.random() * 4}s ease-in-out infinite`,
            }}>
              <div style={{
                width: walker.size * 0.09,
                height: walker.size * 0.09,
                background: '#000',
                borderRadius: '50%',
                position: 'absolute',
                top: '40%',
                left: '35%',
                animation: `alien-look ${2 + Math.random() * 3}s ease-in-out infinite`,
              }} />
            </div>
          </div>
          {/* Mouth */}
          <div style={{
            position: 'absolute',
            bottom: '22%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: walker.size * 0.15,
            height: walker.size * 0.06,
            background: 'rgba(0,0,0,0.5)',
            borderRadius: '0 0 50% 50%',
          }} />
          {/* Antennae */}
          {walker.hasAntennae && (
            <>
              <div style={{
                position: 'absolute',
                top: -walker.size * 0.3,
                left: '30%',
                width: 2,
                height: walker.size * 0.3,
                background: bodyColor,
                transformOrigin: 'bottom',
                animation: `antenna-wave ${0.8 + Math.random() * 0.4}s ease-in-out infinite alternate`,
              }}>
                <div style={{
                  width: walker.size * 0.12,
                  height: walker.size * 0.12,
                  borderRadius: '50%',
                  background: eyeColor,
                  boxShadow: `0 0 6px ${eyeColor}`,
                  position: 'absolute',
                  top: -walker.size * 0.06,
                  left: -walker.size * 0.04,
                }} />
              </div>
              <div style={{
                position: 'absolute',
                top: -walker.size * 0.25,
                right: '30%',
                width: 2,
                height: walker.size * 0.25,
                background: bodyColor,
                transformOrigin: 'bottom',
                animation: `antenna-wave ${0.9 + Math.random() * 0.3}s ease-in-out infinite alternate-reverse`,
              }}>
                <div style={{
                  width: walker.size * 0.1,
                  height: walker.size * 0.1,
                  borderRadius: '50%',
                  background: eyeColor,
                  boxShadow: `0 0 6px ${eyeColor}`,
                  position: 'absolute',
                  top: -walker.size * 0.05,
                  left: -walker.size * 0.03,
                }} />
              </div>
            </>
          )}
        </div>
        {/* Legs */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: walker.size * 0.15,
          marginTop: -2,
        }}>
          <div style={{
            width: walker.size * 0.12,
            height: walker.size * 0.45,
            background: `linear-gradient(${bodyColor}cc, ${bodyColor}44)`,
            borderRadius: '3px 3px 8px 8px',
            transformOrigin: 'top',
            animation: `leg-walk-left ${0.35 + Math.random() * 0.1}s ease-in-out infinite`,
          }} />
          <div style={{
            width: walker.size * 0.12,
            height: walker.size * 0.45,
            background: `linear-gradient(${bodyColor}cc, ${bodyColor}44)`,
            borderRadius: '3px 3px 8px 8px',
            transformOrigin: 'top',
            animation: `leg-walk-right ${0.35 + Math.random() * 0.1}s ease-in-out infinite`,
          }} />
        </div>
      </div>
    </div>
  )
}

// Animated UFO with beam
function AnimatedUfo({ config }) {
  return (
    <div style={{
      position: 'fixed',
      fontSize: config.size || 30,
      zIndex: 9998,
      animation: `${config.path} ${config.duration}s ${config.easing} forwards`,
      pointerEvents: 'none',
      userSelect: 'none',
      filter: `drop-shadow(0 0 20px rgba(0,212,255,0.95))`,
    }}>
      <div style={{ position: 'relative' }}>
        <div style={{ animation: `ufo-wobble ${1 + Math.random()}s ease-in-out infinite` }}>
          🛸
        </div>
        {/* Light beam underneath */}
        {config.showBeam && (
          <div style={{
            position: 'absolute',
            top: '80%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '12px solid transparent',
            borderRight: '12px solid transparent',
            borderTop: '40px solid rgba(0,212,255,0.15)',
            animation: 'beam-pulse 1.5s ease-in-out infinite',
          }} />
        )}
      </div>
    </div>
  )
}

// Shooting star
function ShootingStar({ config }) {
  return (
    <div style={{
      position: 'fixed',
      top: config.startY,
      left: config.startX,
      zIndex: 9997,
      pointerEvents: 'none',
      animation: `shooting-star ${config.duration}s linear forwards`,
      opacity: 0,
    }}>
      <div style={{
        width: 3,
        height: 3,
        borderRadius: '50%',
        background: '#fff',
        boxShadow: '0 0 6px #fff, 0 0 12px rgba(255,255,255,0.5)',
      }}>
        <div style={{
          position: 'absolute',
          top: 1,
          right: 3,
          width: config.tailLength || 30,
          height: 1,
          background: 'linear-gradient(90deg, rgba(255,255,255,0.6), transparent)',
          transform: `rotate(${config.angle || 35}deg)`,
          transformOrigin: 'left center',
        }} />
      </div>
    </div>
  )
}

const ALIEN_COLORS = [
  { body: '#39FF14', eye: '#fff', name: 'green' },
  { body: '#00D4FF', eye: '#FFD700', name: 'blue' },
  { body: '#8B5CF6', eye: '#39FF14', name: 'purple' },
  { body: '#FFD700', eye: '#FF3B3B', name: 'gold' },
  { body: '#FF6B35', eye: '#00D4FF', name: 'orange' },
]

const UFO_PATHS = ['ufo-bezier', 'ufo-bezier-2', 'ufo-bezier-3']
const EASINGS = ['linear', 'ease-in-out', 'ease-out']

export default function EasterEggs() {
  const [walkers, setWalkers] = useState([])
  const [ufos, setUfos] = useState([])
  const [rocket, setRocket] = useState(null)
  const [watermark, setWatermark] = useState(null)
  const [toast, setToast] = useState(null)
  const [stars, setStars] = useState([])

  const toastTimer = useRef(null)
  const walkerIdRef = useRef(0)
  const lastFactIdx = useRef(-1)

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
    const colorSet = ALIEN_COLORS[Math.floor(Math.random() * ALIEN_COLORS.length)]
    const id = ++walkerIdRef.current
    const goRight = Math.random() > 0.35
    const size = 28 + Math.floor(Math.random() * 22)
    const duration = 10 + Math.random() * 12
    const easing = EASINGS[Math.floor(Math.random() * EASINGS.length)]

    const walker = {
      id, key: id,
      size,
      duration,
      easing,
      goRight,
      bottomOffset: 80 + Math.floor(Math.random() * 80),
      color: colorSet.body,
      eyeColor: colorSet.eye,
      hasAntennae: Math.random() > 0.4,
    }

    setWalkers(prev => [...prev, walker])
    setTimeout(() => setWalkers(prev => prev.filter(w => w.id !== id)), (duration + 1) * 1000)
  }

  const spawnUfo = () => {
    const id = Date.now()
    const path = UFO_PATHS[Math.floor(Math.random() * UFO_PATHS.length)]
    const duration = 5 + Math.random() * 5
    const easing = Math.random() > 0.5 ? 'ease-in-out' : 'linear'
    const size = 24 + Math.floor(Math.random() * 16)
    const showBeam = Math.random() > 0.5

    setUfos(prev => [...prev, { id, path, duration, easing, size, showBeam }])
    setTimeout(() => setUfos(prev => prev.filter(u => u.id !== id)), (duration + 1) * 1000)
  }

  const spawnRocket = () => {
    const left = `${15 + Math.random() * 70}%`
    setRocket({ left })
    setTimeout(() => setRocket(null), 4500)
  }

  const spawnStar = () => {
    const id = Date.now()
    const star = {
      id,
      startX: `${Math.random() * 80}%`,
      startY: `${Math.random() * 40}%`,
      duration: 0.6 + Math.random() * 0.8,
      tailLength: 20 + Math.random() * 40,
      angle: 25 + Math.random() * 30,
    }
    setStars(prev => [...prev, star])
    setTimeout(() => setStars(prev => prev.filter(s => s.id !== id)), (star.duration + 0.5) * 1000)
  }

  const spawnWatermark = () => {
    const x = 15 + Math.random() * 65
    const y = 15 + Math.random() * 65
    setWatermark({ x, y })
    setTimeout(() => setWatermark(null), 9000)
  }

  useEffect(() => {
    // More frequent & varied spawning with randomized intervals
    const scheduleNext = (fn, minMs, maxMs) => {
      const delay = minMs + Math.random() * (maxMs - minMs)
      const timer = setTimeout(() => { fn(); scheduleNext(fn, minMs, maxMs) }, delay)
      return timer
    }

    const timers = [
      scheduleNext(spawnWalker, 12000, 30000),     // aliens every 12-30s
      scheduleNext(spawnUfo, 35000, 75000),         // UFO every 35-75s
      scheduleNext(spawnRocket, 60000, 120000),     // rocket every 60-120s
      scheduleNext(spawnWatermark, 45000, 90000),   // watermark every 45-90s
      scheduleNext(spawnStar, 8000, 20000),         // shooting star every 8-20s
    ]

    // Spawn first alien quickly so users see it
    setTimeout(spawnWalker, 5000 + Math.random() * 5000)

    return () => timers.forEach(t => clearTimeout(t))
  }, [])

  return (
    <>
      {/* Alien face watermark */}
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

      {/* Walking aliens with legs */}
      {walkers.map(walker => (
        <WalkingAlien
          key={walker.key}
          walker={walker}
          onClick={() => handleAlienClick(walker.id)}
        />
      ))}

      {/* UFO flybys */}
      {ufos.map(ufo => (
        <AnimatedUfo key={ufo.id} config={ufo} />
      ))}

      {/* Shooting stars */}
      {stars.map(star => (
        <ShootingStar key={star.id} config={star} />
      ))}

      {/* Rocket launch */}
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
