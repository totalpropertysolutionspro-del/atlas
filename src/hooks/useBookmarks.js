import { useState, useCallback } from 'react'

const STORAGE_KEY = 'atlas_saved_articles'

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') }
  catch { return [] }
}

function persist(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function useBookmarks() {
  const [saved, setSaved] = useState(load)

  const save = useCallback((article) => {
    setSaved(prev => {
      const deduped = prev.filter(s => s.link !== article.link)
      const entry = { ...article, savedAt: new Date().toISOString(), read: false }
      const updated = [entry, ...deduped]
      persist(updated)
      return updated
    })
  }, [])

  const remove = useCallback((link) => {
    setSaved(prev => {
      const updated = prev.filter(s => s.link !== link)
      persist(updated)
      return updated
    })
  }, [])

  const markRead = useCallback((link) => {
    setSaved(prev => {
      const updated = prev.map(s => s.link === link ? { ...s, read: true } : s)
      persist(updated)
      return updated
    })
  }, [])

  const isSaved = useCallback((link) => {
    return load().some(s => s.link === link)
  }, [])

  const toggle = useCallback((article) => {
    const current = load()
    if (current.some(s => s.link === article.link)) {
      setSaved(prev => {
        const updated = prev.filter(s => s.link !== article.link)
        persist(updated)
        return updated
      })
    } else {
      setSaved(prev => {
        const entry = { ...article, savedAt: new Date().toISOString(), read: false }
        const updated = [entry, ...prev.filter(s => s.link !== article.link)]
        persist(updated)
        return updated
      })
    }
  }, [])

  return { saved, save, remove, markRead, isSaved, toggle }
}
