import { useState, useEffect } from 'react'
import { Newspaper, RefreshCw, ExternalLink, Globe } from 'lucide-react'

const RSS_FEEDS = [
  { label: 'Reuters World', url: 'https://feeds.reuters.com/Reuters/worldNews', color: '#FF6B35' },
  { label: 'BBC News', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', color: '#00D4FF' },
  { label: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml', color: '#39FF14' },
]

// CORS-free RSS proxy
const PROXY = 'https://api.rss2json.com/v1/api.json?rss_url='

function FeedCard({ feed }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${PROXY}${encodeURIComponent(feed.url)}&count=8`)
      .then(r => r.json())
      .then(data => {
        if (data.items) setItems(data.items)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [feed.url])

  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${feed.color}18`, borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ padding: '12px 16px', borderBottom: `1px solid ${feed.color}18`, display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: feed.color, boxShadow: `0 0 6px ${feed.color}` }} />
        <span style={{ fontSize: 12, fontWeight: 700, color: feed.color, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{feed.label}</span>
      </div>
      <div style={{ maxHeight: 320, overflow: 'auto' }}>
        {loading ? (
          <div style={{ padding: 20, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>Loading...</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 20, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>No items loaded</div>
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
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00D4FF', boxShadow: '0 0 8px #00D4FF' }} />
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#00D4FF', letterSpacing: '0.05em' }}>WORLD INTEL</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {RSS_FEEDS.map(feed => <FeedCard key={feed.label} feed={feed} />)}
      </div>
    </div>
  )
}
