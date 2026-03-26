import { useState, useEffect } from 'react'
import { Newspaper, ExternalLink } from 'lucide-react'

const RSS_FEEDS = [
  { label: 'Reuters World', url: 'https://feeds.reuters.com/Reuters/worldNews', color: '#FF6B35', site: 'https://reuters.com' },
  { label: 'BBC News', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', color: '#00D4FF', site: 'https://bbc.com/news' },
  { label: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml', color: '#39FF14', site: 'https://aljazeera.com' },
  { label: 'AP News', url: 'https://feeds.apnews.com/rss/apf-topnews', color: '#FFD700', site: 'https://apnews.com' },
  { label: 'Space.com', url: 'https://www.space.com/feeds/all', color: '#8B5CF6', site: 'https://space.com' },
  { label: 'TechCrunch', url: 'https://techcrunch.com/feed/', color: '#00FF88', site: 'https://techcrunch.com' },
]

const PROXY = 'https://api.rss2json.com/v1/api.json?rss_url='

const DIRECT_LINKS = [
  { name: 'Reuters', url: 'https://reuters.com', color: '#FF6B35' },
  { name: 'BBC News', url: 'https://bbc.com/news/world', color: '#00D4FF' },
  { name: 'AP News', url: 'https://apnews.com', color: '#FFD700' },
  { name: 'Al Jazeera', url: 'https://aljazeera.com', color: '#39FF14' },
  { name: 'TechCrunch', url: 'https://techcrunch.com', color: '#00FF88' },
  { name: 'Space.com', url: 'https://space.com', color: '#8B5CF6' },
]

function FeedCard({ feed }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch(`${PROXY}${encodeURIComponent(feed.url)}&count=8`)
      .then(r => r.json())
      .then(data => {
        if (data.items && data.items.length > 0) {
          setItems(data.items)
        } else {
          setError(true)
        }
        setLoading(false)
      })
      .catch(() => { setError(true); setLoading(false) })
  }, [feed.url])

  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${feed.color}18`, borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ padding: '12px 16px', borderBottom: `1px solid ${feed.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: feed.color, boxShadow: `0 0 6px ${feed.color}` }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: feed.color, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{feed.label}</span>
        </div>
        <a href={feed.site} target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center' }}>
          <ExternalLink size={12} />
        </a>
      </div>
      <div style={{ maxHeight: 320, overflow: 'auto' }}>
        {loading ? (
          <div style={{ padding: 20, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>Loading...</div>
        ) : error || items.length === 0 ? (
          <a href={feed.site} target="_blank" rel="noopener noreferrer" style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '16px', textDecoration: 'none',
            color: feed.color, fontSize: 12,
          }}>
            <ExternalLink size={13} />
            Open {feed.label} directly →
          </a>
        ) : items.map((item, i) => (
          <a
            key={i}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block', padding: '10px 16px',
              borderBottom: '1px solid rgba(255,255,255,0.04)',
              textDecoration: 'none', transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', lineHeight: 1.5, marginBottom: 4 }}>{item.title}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>{new Date(item.pubDate).toLocaleString()}</div>
          </a>
        ))}
      </div>
    </div>
  )
}

export default function WorldIntelPage() {
  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '24px 24px 100px', color: '#fff', fontFamily: 'Space Grotesk, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00D4FF', boxShadow: '0 0 8px #00D4FF' }} />
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#00D4FF', letterSpacing: '0.05em' }}>WORLD INTEL</h1>
      </div>

      {/* Quick links */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        {DIRECT_LINKS.map(l => (
          <a
            key={l.name}
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
              background: `${l.color}14`, border: `1px solid ${l.color}33`,
              color: l.color, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5,
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = `${l.color}26`}
            onMouseLeave={e => e.currentTarget.style.background = `${l.color}14`}
          >
            <ExternalLink size={10} />
            {l.name}
          </a>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {RSS_FEEDS.map(feed => <FeedCard key={feed.label} feed={feed} />)}
      </div>
    </div>
  )
}
