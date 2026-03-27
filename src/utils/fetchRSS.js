/**
 * Cascading RSS feed fetcher with multiple proxy fallbacks.
 * Tries multiple strategies to fetch RSS/Atom feeds, handling CORS restrictions.
 */

const PROXIES = [
  (url) => `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}&count=12`,
  (url) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
  (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
]

function parseXMLFeed(xmlText) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xmlText, 'text/xml')

  // Try RSS format first
  let items = doc.querySelectorAll('item')
  if (items.length === 0) {
    // Try Atom format
    items = doc.querySelectorAll('entry')
  }

  return Array.from(items).slice(0, 12).map(item => {
    const getTag = (tag) => {
      const el = item.querySelector(tag)
      return el?.textContent?.trim() || ''
    }
    const getLink = () => {
      // RSS <link>
      const link = item.querySelector('link')
      if (link?.textContent?.trim()) return link.textContent.trim()
      // Atom <link href="...">
      if (link?.getAttribute('href')) return link.getAttribute('href')
      return item.querySelector('guid')?.textContent?.trim() || '#'
    }

    return {
      title: getTag('title') || 'Untitled',
      link: getLink(),
      pubDate: getTag('pubDate') || getTag('published') || getTag('updated') || '',
      description: getTag('description') || getTag('summary') || getTag('content') || '',
    }
  })
}

/**
 * Fetch an RSS/Atom feed using cascading proxy strategy.
 * Returns parsed items array or throws if all strategies fail.
 */
export async function fetchFeed(feedUrl) {
  const errors = []

  // Strategy 1: rss2json (returns JSON directly)
  try {
    const res = await fetch(PROXIES[0](feedUrl), { signal: AbortSignal.timeout(8000) })
    if (res.ok) {
      const data = await res.json()
      if (data.status === 'ok' && data.items?.length > 0) {
        return data.items.map(item => ({
          title: item.title || 'Untitled',
          link: item.link || item.guid || '#',
          pubDate: item.pubDate || '',
          description: item.description || item.content || '',
        }))
      }
    }
  } catch (e) {
    errors.push(`rss2json: ${e.message}`)
  }

  // Strategy 2: allorigins (returns { contents: "..." })
  try {
    const res = await fetch(PROXIES[1](feedUrl), { signal: AbortSignal.timeout(8000) })
    if (res.ok) {
      const data = await res.json()
      if (data.contents) {
        const items = parseXMLFeed(data.contents)
        if (items.length > 0) return items
      }
    }
  } catch (e) {
    errors.push(`allorigins: ${e.message}`)
  }

  // Strategy 3: corsproxy.io (returns raw XML)
  try {
    const res = await fetch(PROXIES[2](feedUrl), { signal: AbortSignal.timeout(8000) })
    if (res.ok) {
      const text = await res.text()
      const items = parseXMLFeed(text)
      if (items.length > 0) return items
    }
  } catch (e) {
    errors.push(`corsproxy: ${e.message}`)
  }

  // Strategy 4: Direct fetch (some feeds allow CORS)
  try {
    const res = await fetch(feedUrl, { signal: AbortSignal.timeout(6000) })
    if (res.ok) {
      const text = await res.text()
      const items = parseXMLFeed(text)
      if (items.length > 0) return items
    }
  } catch (e) {
    errors.push(`direct: ${e.message}`)
  }

  throw new Error(`All feed strategies failed for ${feedUrl}: ${errors.join('; ')}`)
}

/**
 * Format raw feed items into the article format used by the app.
 */
export function formatArticles(rawItems, feedMeta) {
  return rawItems.slice(0, 8).map(item => ({
    title: item.title || 'Untitled',
    link: item.link || '#',
    pubDate: item.pubDate,
    snippet: (item.description || '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 220) + '…',
    source: feedMeta.label,
    color: feedMeta.color,
  }))
}
