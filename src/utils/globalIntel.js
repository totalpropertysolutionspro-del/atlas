/**
 * Global intel: world news feed used by the top ticker and the GlobalIntelPage.
 *
 * Primary source: GDELT DOC API (free, no auth).
 *   https://api.gdeltproject.org/api/v2/doc/doc
 *   Tends to rate-limit if called more than once every 5s.
 *
 * Fallback: RSS aggregation (`fetchRSS.js`) of major outlets.
 */

import { fetchFeed } from './fetchRSS'

const GDELT_BASE = 'https://api.gdeltproject.org/api/v2/doc/doc'

const RSS_FALLBACK = [
  { url: 'https://feeds.reuters.com/reuters/worldNews',                 source: 'Reuters' },
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml',                  source: 'BBC' },
  { url: 'https://feeds.npr.org/1001/rss.xml',                           source: 'NPR' },
  { url: 'https://www.aljazeera.com/xml/rss/all.xml',                    source: 'Al Jazeera' },
  { url: 'https://www.theguardian.com/world/rss',                        source: 'Guardian' },
  { url: 'https://rss.dw.com/xml/rss-en-world',                          source: 'Deutsche Welle' },
]

export const INTEL_TOPICS = [
  { id: 'world',    query: 'world',                  label: 'WORLD'   },
  { id: 'conflict', query: 'conflict OR war',        label: 'CONFLICT'},
  { id: 'space',    query: 'space OR rocket OR nasa',label: 'SPACE'   },
  { id: 'cyber',    query: 'cyberattack OR hack',    label: 'CYBER'   },
  { id: 'climate',  query: 'climate OR wildfire',    label: 'CLIMATE' },
  { id: 'economy',  query: 'economy OR market',      label: 'ECONOMY' },
]

function normalizeGdelt(article) {
  return {
    id: article.url,
    title: article.title,
    url: article.url,
    source: article.domain || article.sourcecountry || 'web',
    country: article.sourcecountry || null,
    published: article.seendate ? parseGdeltDate(article.seendate) : null,
    lang: article.language || 'en',
    image: article.socialimage || null,
  }
}

function parseGdeltDate(s) {
  // "20260418T051500Z"
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?$/.exec(s)
  if (!m) return null
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6])).toISOString()
}

/** Primary: GDELT doc API. */
export async function fetchGdelt(query = 'world', max = 25) {
  const url = `${GDELT_BASE}?query=${encodeURIComponent(query)}&mode=ArtList&maxrecords=${max}&format=json&sort=DateDesc`
  const r = await fetch(url, { signal: AbortSignal.timeout(9000) })
  if (!r.ok) throw new Error(`GDELT ${r.status}`)
  const text = await r.text()
  if (text.trim().startsWith('{')) {
    const data = JSON.parse(text)
    return (data.articles || []).map(normalizeGdelt)
  }
  // Rate-limit / error page — gives plain text
  throw new Error('GDELT: non-JSON response (rate limited)')
}

/** Fallback: pull from a few major RSS feeds and merge. */
export async function fetchRSSWorld(max = 25) {
  const results = await Promise.allSettled(
    RSS_FALLBACK.map(f =>
      fetchFeed(f.url).then(items => items.slice(0, 8).map(i => ({
        id: i.link,
        title: i.title,
        url: i.link,
        source: f.source,
        country: null,
        published: i.pubDate ? new Date(i.pubDate).toISOString() : null,
        lang: 'en',
        image: null,
      })))
    )
  )
  const merged = results.flatMap(r => r.status === 'fulfilled' ? r.value : [])
  merged.sort((a, b) => (b.published || '').localeCompare(a.published || ''))
  return merged.slice(0, max)
}

/** Try GDELT first, fall back to RSS if GDELT fails or returns nothing. */
export async function fetchIntel({ query = 'world', max = 25 } = {}) {
  try {
    const items = await fetchGdelt(query, max)
    if (items.length > 0) return { source: 'gdelt', items }
  } catch { /* fall through to RSS */ }
  const items = await fetchRSSWorld(max)
  return { source: 'rss', items }
}
