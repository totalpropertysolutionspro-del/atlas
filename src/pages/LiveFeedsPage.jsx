import { useState } from 'react'
import { Radio, ExternalLink, Plane } from 'lucide-react'

const FEEDS = [
  {
    id: 'nasatv',
    title: 'NASA TV Live',
    description: 'Official NASA Television 24/7',
    embedUrl: 'https://www.youtube.com/embed/21X5lGlDOfg?autoplay=1&mute=1',
    category: 'Space',
    color: '#00D4FF',
    live: true,
    isYoutube: true,
  },
  {
    id: 'iss',
    title: 'Earth from ISS (4K)',
    description: 'Live 4K view of Earth from the International Space Station',
    embedUrl: 'https://www.youtube.com/embed/xRPjKQtRXR8?autoplay=0&mute=1',
    category: 'Space',
    color: '#00D4FF',
    live: true,
    isYoutube: true,
  },
  {
    id: 'kilauea',
    title: 'Kilauea Volcano Live',
    description: "USGS live cam — Halemaʻumaʻu Crater, Hawaii",
    embedUrl: 'https://www.youtube.com/embed/wj2cjuGSbHo?autoplay=0&mute=1',
    category: 'Earth',
    color: '#FF3B3B',
    live: true,
    isYoutube: true,
  },
  {
    id: 'spaceuniverse',
    title: 'Space & Universe',
    description: 'Space exploration and universe documentary stream',
    embedUrl: 'https://www.youtube.com/embed/nkHHFEF4JEs?autoplay=0&mute=1',
    category: 'Space',
    color: '#8B5CF6',
    live: true,
    isYoutube: true,
  },
  {
    id: 'jacksonhole',
    title: 'Jackson Hole Town Square',
    description: 'Live cam — Jackson Hole, Wyoming',
    embedUrl: 'https://www.youtube.com/embed/1EiC9bvVGnk?autoplay=0&mute=1',
    category: 'Cities',
    color: '#8B5CF6',
    live: true,
    isYoutube: true,
  },
  {
    id: 'flightradar',
    title: 'Live Flight Radar',
    description: 'Real-time global aircraft tracking via ADS-B Exchange',
    embedUrl: 'https://globe.adsbexchange.com/?&mlat=1&zoom=3',
    category: 'Earth',
    color: '#FFD700',
    live: true,
    isYoutube: false,
    externalUrl: 'https://www.flightradar24.com/',
  },
]

const CATEGORIES = ['All', 'Space', 'Earth', 'Cities']

export default function LiveFeedsPage() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [activeEmbed, setActiveEmbed] = useState(null)

  const filtered = FEEDS.filter(f => activeCategory === 'All' || f.category === activeCategory)

  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '20px 20px 80px 20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'rgba(255,59,59,0.15)', border: '1px solid rgba(255,59,59,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Radio size={18} color="#FF3B3B" />
        </div>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>Live Feeds</h1>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Real-time streams from around Earth and space</p>
        </div>
        <div style={{
          marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(255,59,59,0.12)', border: '1px solid rgba(255,59,59,0.3)',
          borderRadius: 20, padding: '4px 12px',
        }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#FF3B3B', animation: 'pulse-dot 1.5s infinite' }} />
          <span style={{ fontSize: 11, color: '#FF3B3B', fontWeight: 600 }}>LIVE</span>
        </div>
      </div>

      {/* Category filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)} style={{
            padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 500,
            background: activeCategory === cat ? 'rgba(255,59,59,0.2)' : 'rgba(255,255,255,0.05)',
            border: activeCategory === cat ? '1px solid rgba(255,59,59,0.4)' : '1px solid rgba(255,255,255,0.08)',
            color: activeCategory === cat ? '#FF3B3B' : 'rgba(255,255,255,0.5)',
            cursor: 'pointer', transition: 'all 0.2s',
          }}>{cat}</button>
        ))}
      </div>

      {/* Active embed */}
      {activeEmbed && (
        <div style={{ marginBottom: 20 }}>
          <div style={{
            background: 'rgba(255,255,255,0.04)', border: `1px solid ${activeEmbed.color}40`,
            borderRadius: 12, overflow: 'hidden',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{activeEmbed.title}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {activeEmbed.externalUrl && (
                  <a href={activeEmbed.externalUrl} target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 11, color: activeEmbed.color, background: `${activeEmbed.color}15`, border: `1px solid ${activeEmbed.color}30`, borderRadius: 6, padding: '4px 10px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Plane size={11} />
                    FlightRadar24 ↗
                  </a>
                )}
                <button onClick={() => setActiveEmbed(null)} style={{
                  background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: 18,
                }}>×</button>
              </div>
            </div>
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
              <iframe
                src={activeEmbed.embedUrl}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
        gap: 16,
      }}>
        {filtered.map(feed => (
          <div
            key={feed.id}
            className="glass-card"
            style={{ overflow: 'hidden', cursor: 'pointer' }}
            onClick={() => setActiveEmbed(feed)}
          >
            {/* Preview embed */}
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, background: '#000' }}>
              <iframe
                src={feed.isYoutube ? feed.embedUrl + '&controls=0' : feed.embedUrl}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none', pointerEvents: 'none' }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                loading="lazy"
              />
              {/* Live badge */}
              <div style={{
                position: 'absolute', top: 10, left: 10,
                background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
                border: `1px solid ${feed.color}44`, borderRadius: 20,
                padding: '3px 10px', display: 'flex', alignItems: 'center', gap: 5,
              }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: feed.color }} />
                <span style={{ fontSize: 10, color: feed.color, fontWeight: 700 }}>LIVE</span>
              </div>
              {/* Category badge */}
              <div style={{
                position: 'absolute', top: 10, right: 10,
                background: 'rgba(0,0,0,0.7)', borderRadius: 6, padding: '2px 8px',
              }}>
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)' }}>{feed.category}</span>
              </div>
            </div>
            <div style={{ padding: '12px 14px' }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{feed.title}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>{feed.description}</div>
              <div style={{
                marginTop: 10, display: 'flex', alignItems: 'center', gap: 4,
                color: feed.color, fontSize: 12, fontWeight: 500,
              }}>
                <ExternalLink size={12} />
                <span>Click to expand</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
