import { useState } from 'react'
import { Bookmark, ExternalLink, Trash2, CheckCircle, Circle, BookOpen, Search, Download } from 'lucide-react'
import { useBookmarks } from '../hooks/useBookmarks'

export default function LibraryPage() {
  const { saved, remove, markRead } = useBookmarks()
  const [filter, setFilter] = useState('all')    // 'all' | 'unread' | 'read'
  const [selectedArticle, setSelectedArticle] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = saved.filter(a => {
    if (filter === 'unread' && a.read) return false
    if (filter === 'read' && !a.read) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const matchTitle   = (a.title || '').toLowerCase().includes(q)
      const matchSource  = (a.source || '').toLowerCase().includes(q)
      const matchSnippet = (a.snippet || '').toLowerCase().includes(q)
      if (!matchTitle && !matchSource && !matchSnippet) return false
    }
    return true
  })

  const unreadCount = saved.filter(a => !a.read).length

  const openArticle = (article) => {
    setSelectedArticle(article)
    if (!article.read) markRead(article.link)
  }

  const exportLibrary = () => {
    const json = JSON.stringify(saved, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `atlas-library-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div
      className="grid-bg"
      style={{ height: '100%', overflow: 'auto', padding: '24px 24px 100px', color: '#fff', fontFamily: 'Space Grotesk, sans-serif', position: 'relative' }}
    >
      <div className="scan-line" />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FFD700', boxShadow: '0 0 8px #FFD700', animation: 'pulse-dot 2s ease-in-out infinite' }} />
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#FFD700', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Library
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={exportLibrary}
            disabled={saved.length === 0}
            title="Export library as JSON"
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: saved.length > 0 ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${saved.length > 0 ? 'rgba(0,212,255,0.25)' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 8, padding: '5px 12px',
              color: saved.length > 0 ? '#00D4FF' : 'rgba(255,255,255,0.2)',
              cursor: saved.length > 0 ? 'pointer' : 'default',
              fontSize: 10, fontWeight: 700, letterSpacing: '0.08em',
              fontFamily: 'Space Grotesk, sans-serif', transition: 'all 0.2s',
            }}
          >
            <Download size={12} />
            EXPORT
          </button>
          <div style={{ fontSize: 10, color: 'rgba(255,215,0,0.6)', background: 'rgba(255,215,0,0.06)', border: '1px solid rgba(255,215,0,0.2)', borderRadius: 6, padding: '4px 10px', letterSpacing: '0.1em' }}>
            {saved.length} saved · {unreadCount} unread
          </div>
        </div>
      </div>

      {/* Search bar */}
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,215,0,0.4)', pointerEvents: 'none' }} />
        <input
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search by title, source, or snippet..."
          style={{
            width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,215,0,0.15)',
            borderRadius: 10, padding: '10px 12px 10px 36px', color: '#fff', fontSize: 12,
            fontFamily: 'Space Grotesk, sans-serif', outline: 'none', transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = 'rgba(255,215,0,0.4)'}
          onBlur={e => e.target.style.borderColor = 'rgba(255,215,0,0.15)'}
        />
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: 0 }}>
        {[['all', 'All Saved'], ['unread', 'Unread'], ['read', 'Read']].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            style={{
              padding: '8px 16px', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', cursor: 'pointer',
              background: 'none', border: 'none',
              borderBottom: filter === id ? '2px solid #FFD700' : '2px solid transparent',
              color: filter === id ? '#FFD700' : 'rgba(255,255,255,0.35)',
              transition: 'all 0.2s', textTransform: 'uppercase',
            }}
          >{label}</button>
        ))}
      </div>

      {saved.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>📚</div>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>No saved articles yet.<br />Bookmark articles from Intel or UAP pages.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>
            {searchQuery.trim() ? `No results for "${searchQuery}"` : `No ${filter} articles.`}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((article, i) => (
            <div
              key={article.link}
              className="hud-card"
              style={{
                background: article.read ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${article.color || '#FFD700'}18`,
                borderLeft: `3px solid ${article.read ? 'rgba(255,255,255,0.15)' : (article.color || '#FFD700')}`,
                borderRadius: 10, padding: '14px 16px',
                boxShadow: article.read ? 'none' : `0 0 10px ${article.color || '#FFD700'}08`,
                animation: `float-in 0.4s ease ${i * 0.03}s both`,
                transition: 'all 0.2s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => openArticle(article)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{
                      fontSize: 9, fontWeight: 700, color: article.color || '#FFD700',
                      background: `${article.color || '#FFD700'}18`,
                      border: `1px solid ${article.color || '#FFD700'}30`,
                      borderRadius: 4, padding: '2px 7px', letterSpacing: '0.08em',
                    }}>
                      {article.source}
                    </span>
                    {!article.read && (
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00D4FF', display: 'inline-block' }} />
                    )}
                    <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.25)', marginLeft: 'auto' }}>
                      {article.savedAt ? new Date(article.savedAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: article.read ? 'rgba(255,255,255,0.5)' : '#fff', marginBottom: 6, lineHeight: 1.4 }}>
                    {article.title}
                  </div>
                  {article.snippet && (
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>{article.snippet}</div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                  <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open article"
                    style={{ color: 'rgba(0,212,255,0.5)', display: 'flex', padding: 4 }}
                    onClick={() => markRead(article.link)}
                  >
                    <ExternalLink size={14} />
                  </a>
                  <button
                    onClick={() => markRead(article.link)}
                    title={article.read ? 'Marked read' : 'Mark as read'}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: article.read ? '#39FF14' : 'rgba(255,255,255,0.25)', display: 'flex' }}
                  >
                    {article.read ? <CheckCircle size={14} /> : <Circle size={14} />}
                  </button>
                  <button
                    onClick={() => remove(article.link)}
                    title="Remove from library"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: 'rgba(255,59,59,0.4)', display: 'flex' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#FF3B3B'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,59,59,0.4)'}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div
          onClick={() => setSelectedArticle(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
            backdropFilter: 'blur(8px)',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="hud-card"
            style={{
              background: 'rgba(8,8,18,0.99)', border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: 14, padding: '28px 28px 24px', maxWidth: 680, width: '100%',
              maxHeight: '80vh', overflow: 'auto',
              boxShadow: '0 0 40px rgba(0,212,255,0.1), 0 20px 60px rgba(0,0,0,0.8)',
              animation: 'float-in 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <span style={{
                fontSize: 9, fontWeight: 700, color: selectedArticle.color || '#FFD700',
                background: `${selectedArticle.color || '#FFD700'}18`,
                border: `1px solid ${selectedArticle.color || '#FFD700'}30`,
                borderRadius: 4, padding: '2px 7px', letterSpacing: '0.08em',
              }}>
                {selectedArticle.source}
              </span>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginLeft: 'auto' }}>
                {selectedArticle.pubDate ? new Date(selectedArticle.pubDate).toLocaleDateString() : ''}
              </span>
              <button
                onClick={() => setSelectedArticle(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 18, lineHeight: 1, padding: '0 4px', marginLeft: 4 }}
              >×</button>
            </div>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: '#fff', lineHeight: 1.4, marginBottom: 16 }}>
              {selectedArticle.title}
            </h2>
            {selectedArticle.snippet && (
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', lineHeight: 1.8, marginBottom: 24 }}>
                {selectedArticle.snippet}
              </p>
            )}
            <a
              href={selectedArticle.link}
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
              onClick={() => markRead(selectedArticle.link)}
            >
              <ExternalLink size={14} />
              Read Full Article
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
