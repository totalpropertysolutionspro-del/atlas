import { useState, useEffect, useCallback } from 'react'
import { ExternalLink, Search, Bookmark, BookmarkCheck, X, RefreshCw } from 'lucide-react'
import { useBookmarks } from '../hooks/useBookmarks'
import { fetchFeed, formatArticles } from '../utils/fetchRSS'

const CATEGORIES = [
  {
    id: 'uap',
    label: '🛸 UAP / UFO',
    color: '#39FF14',
    feeds: [
      { label: 'The Debrief',      url: 'https://thedebrief.org/feed/',                              color: '#00D4FF' },
      { label: 'NUFORC',           url: 'https://nuforc.org/feed/',                                  color: '#8B5CF6' },
      { label: 'UAP News',         url: 'https://www.uapmedia.uk/feed',                              color: '#39FF14' },
    ],
  },
  {
    id: 'disclosure',
    label: '🏛 Disclosure',
    color: '#00D4FF',
    feeds: [
      { label: 'The Debrief',      url: 'https://thedebrief.org/feed/',                              color: '#00D4FF' },
      { label: 'The Intercept',    url: 'https://theintercept.com/feed/?rss',                        color: '#39FF14' },
    ],
  },
  {
    id: 'space',
    label: '🔭 Space',
    color: '#8B5CF6',
    feeds: [
      { label: 'Space.com',        url: 'https://www.space.com/feeds/all',                           color: '#8B5CF6' },
      { label: 'NASA Breaking',    url: 'https://www.nasa.gov/feed/',                                color: '#00D4FF' },
      { label: 'SpaceNews',        url: 'https://spacenews.com/feed/',                               color: '#FFD700' },
    ],
  },
  {
    id: 'ai',
    label: '🤖 AI / Tech',
    color: '#FFD700',
    feeds: [
      { label: 'TechCrunch',       url: 'https://techcrunch.com/feed/',                              color: '#00FF88' },
      { label: 'Ars Technica',     url: 'https://feeds.arstechnica.com/arstechnica/technology-lab',  color: '#FF6B35' },
      { label: 'The Verge',        url: 'https://www.theverge.com/rss/index.xml',                    color: '#8B5CF6' },
    ],
  },
  {
    id: 'science',
    label: '🔬 Science',
    color: '#FF6B35',
    feeds: [
      { label: 'Live Science',     url: 'https://www.livescience.com/feeds/all',                     color: '#FF6B35' },
      { label: 'Phys.org',         url: 'https://phys.org/rss-feed/',                                color: '#FFD700' },
      { label: 'ScienceDaily',     url: 'https://www.sciencedaily.com/rss/all.xml',                  color: '#00D4FF' },
    ],
  },
  {
    id: 'world',
    label: '🌍 World',
    color: '#FF3B3B',
    feeds: [
      { label: 'Al Jazeera',       url: 'https://www.aljazeera.com/xml/rss/all.xml',                 color: '#39FF14' },
      { label: 'NPR News',         url: 'https://feeds.npr.org/1001/rss.xml',                        color: '#00D4FF' },
      { label: 'Guardian World',   url: 'https://www.theguardian.com/world/rss',                     color: '#FFD700' },
      { label: 'ABC News',         url: 'https://abcnews.go.com/abcnews/internationalheadlines',     color: '#FF6B35' },
    ],
  },
]

function useCategoryFeed(category) {
  const [articles, setArticles] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const results = await Promise.allSettled(
        category.feeds.map(feed =>
          fetchFeed(feed.url)
            .then(items => formatArticles(items, feed))
        )
      )
      const fulfilled = results.filter(r => r.status === 'fulfilled')
      const all = fulfilled
        .flatMap(r => r.value)
        .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate))
      setArticles(all)
      if (all.length === 0) {
        const reasons = results
          .filter(r => r.status === 'rejected')
          .map(r => r.reason?.message || 'Unknown error')
        setError(`Feed unavailable — tried multiple sources. ${reasons.length > 0 ? reasons[0] : ''}`)
      }
    } catch {
      setError('Network error — check your connection')
    } finally {
      setLoading(false)
    }
  }, [category])

  useEffect(() => { load() }, [load])
  return { articles, loading, error, reload: load }
}

function ArticleModal({ article, onClose, onToggleSave, isSaved }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
        backdropFilter: 'blur(10px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="hud-card"
        style={{
          background: 'rgba(6,6,16,0.99)', border: '1px solid rgba(0,212,255,0.25)',
          borderRadius: 14, padding: '28px', maxWidth: 680, width: '100%',
          maxHeight: '80vh', overflow: 'auto',
          boxShadow: '0 0 40px rgba(0,212,255,0.12), 0 24px 60px rgba(0,0,0,0.9)',
          animation: 'float-in 0.2s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <span style={{
            fontSize: 9, fontWeight: 700, color: article.color,
            background: `${article.color}18`, border: `1px solid ${article.color}30`,
            borderRadius: 4, padding: '2px 8px', letterSpacing: '0.08em',
          }}>
            {article.source}
          </span>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginLeft: 'auto' }}>
            {article.pubDate ? new Date(article.pubDate).toLocaleDateString() : ''}
          </span>
          <button
            onClick={() => onToggleSave(article)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: isSaved ? '#FFD700' : 'rgba(255,255,255,0.35)', display: 'flex' }}
          >
            {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
          </button>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 20, lineHeight: 1, padding: '0 4px', marginLeft: 2 }}
          >×</button>
        </div>
        <h2 style={{ fontSize: 17, fontWeight: 700, color: '#fff', lineHeight: 1.4, marginBottom: 16 }}>
          {article.title}
        </h2>
        {article.snippet && (
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.62)', lineHeight: 1.85, marginBottom: 24 }}>
            {article.snippet}
          </p>
        )}
        <div style={{ display: 'flex', gap: 10 }}>
          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '10px 20px', borderRadius: 8,
              background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)',
              color: '#00D4FF', textDecoration: 'none', fontSize: 13, fontWeight: 600,
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,212,255,0.1)'}
          >
            <ExternalLink size={14} />
            Read Full Article
          </a>
          <button
            onClick={() => onToggleSave(article)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '10px 20px', borderRadius: 8,
              background: isSaved ? 'rgba(255,215,0,0.15)' : 'rgba(255,255,255,0.05)',
              border: isSaved ? '1px solid rgba(255,215,0,0.4)' : '1px solid rgba(255,255,255,0.1)',
              color: isSaved ? '#FFD700' : 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.2s',
            }}
          >
            {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}

function CategoryFeed({ category }) {
  const { articles, loading, error, reload } = useCategoryFeed(category)
  const { toggle, isSaved } = useBookmarks()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const displayed = search.trim()
    ? articles.filter(a =>
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        (a.snippet || '').toLowerCase().includes(search.toLowerCase())
      )
    : articles

  return (
    <div>
      {/* Search bar */}
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={13} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none' }} />
        <input
          type="text"
          placeholder={`Search ${category.label} articles…`}
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '9px 12px 9px 34px',
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8, color: '#fff', fontSize: 12, outline: 'none',
            fontFamily: 'Space Grotesk, sans-serif',
            transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = `${category.color}50`}
          onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
        />
        {search && (
          <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex' }}>
            <X size={13} />
          </button>
        )}
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: 32, color: `${category.color}80` }}>
          <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', animation: 'pulse-dot 1.5s infinite' }}>
            ◈ ACQUIRING SIGNAL…
          </div>
        </div>
      )}

      {error && !loading && (
        <div style={{ padding: 16, background: 'rgba(255,107,53,0.06)', border: '1px solid rgba(255,107,53,0.2)', borderRadius: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,107,53,0.7)', flex: 1 }}>{error}</p>
            <button onClick={reload} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', display: 'flex' }}>
              <RefreshCw size={13} />
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {category.feeds.map(f => (
              <a key={f.label} href={f.url.replace('/feed/', '').replace('/feeds/all', '').replace('/feed', '')}
                target="_blank" rel="noopener noreferrer"
                style={{ fontSize: 11, color: f.color, background: `${f.color}10`, border: `1px solid ${f.color}30`, borderRadius: 6, padding: '4px 10px', textDecoration: 'none' }}>
                {f.label} ↗
              </a>
            ))}
          </div>
        </div>
      )}

      {!loading && displayed.length === 0 && !error && (
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12, padding: '16px 0' }}>No results for "{search}"</p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {displayed.map((article, i) => {
          const saved = isSaved(article.link)
          return (
            <div
              key={article.link + i}
              className="hud-card"
              style={{
                background: 'rgba(255,255,255,0.025)',
                border: `1px solid ${article.color}15`,
                borderLeft: `3px solid ${article.color}`,
                borderRadius: 10, padding: '12px 14px',
                boxShadow: `0 0 8px ${article.color}06`,
                animation: `float-in 0.35s ease ${i * 0.03}s both`,
                transition: 'background 0.15s',
                cursor: 'pointer',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.025)'}
              onClick={() => setSelected(article)}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                    <span style={{
                      fontSize: 9, fontWeight: 700, color: article.color,
                      background: `${article.color}15`, border: `1px solid ${article.color}28`,
                      borderRadius: 4, padding: '1px 6px', letterSpacing: '0.07em',
                    }}>
                      {article.source}
                    </span>
                    <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.22)', marginLeft: 'auto' }}>
                      {article.pubDate ? new Date(article.pubDate).toLocaleDateString() : ''}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', lineHeight: 1.45, marginBottom: 4 }}>
                    {article.title}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', lineHeight: 1.55 }}>
                    {article.snippet}
                  </div>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); toggle(article) }}
                  title={saved ? 'Remove from library' : 'Save to library'}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: saved ? '#FFD700' : 'rgba(255,255,255,0.2)', flexShrink: 0, display: 'flex', marginTop: 2 }}
                  onMouseEnter={e => !saved && (e.currentTarget.style.color = 'rgba(255,215,0,0.6)')}
                  onMouseLeave={e => !saved && (e.currentTarget.style.color = 'rgba(255,255,255,0.2)')}
                >
                  {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {selected && (
        <ArticleModal
          article={selected}
          onClose={() => setSelected(null)}
          onToggleSave={toggle}
          isSaved={isSaved(selected.link)}
        />
      )}
    </div>
  )
}

export default function WorldIntelPage() {
  const [activeCategory, setActiveCategory] = useState('world')
  const category = CATEGORIES.find(c => c.id === activeCategory)

  return (
    <div
      className="grid-bg"
      style={{ height: '100%', overflow: 'auto', padding: '24px 24px 100px', color: '#fff', fontFamily: 'Space Grotesk, sans-serif', position: 'relative' }}
    >
      <div className="scan-line" />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00D4FF', boxShadow: '0 0 8px #00D4FF', animation: 'pulse-dot 2s ease-in-out infinite' }} />
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#00D4FF', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            World Intel
          </h1>
        </div>
        <div style={{ fontSize: 10, color: 'rgba(0,212,255,0.5)', background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 6, padding: '4px 10px', letterSpacing: '0.1em' }}>
          LIVE FEEDS
        </div>
      </div>

      {/* Category tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 24 }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: 'pointer',
              background: activeCategory === cat.id ? `${cat.color}20` : 'rgba(255,255,255,0.04)',
              border: activeCategory === cat.id ? `1px solid ${cat.color}50` : '1px solid rgba(255,255,255,0.08)',
              color: activeCategory === cat.id ? cat.color : 'rgba(255,255,255,0.45)',
              transition: 'all 0.2s',
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Active category feed */}
      {category && <CategoryFeed key={category.id} category={category} />}
    </div>
  )
}
