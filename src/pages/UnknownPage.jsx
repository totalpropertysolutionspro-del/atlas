import { useState, useEffect, useRef } from 'react'
import { AlertTriangle, MapPin, ExternalLink, Bookmark, BookmarkCheck, RefreshCw, Trash2, Save, Search, Download, Edit3, X, Tag } from 'lucide-react'
import { useBookmarks } from '../hooks/useBookmarks'
import { fetchFeed } from '../utils/fetchRSS'
import { memLocal } from '../utils/memoryStore'

const RESEARCH_KEY = 'atlas_research_notes'

function ResearchBoard() {
  const [notes, setNotes]       = useState(() => {
    try { return JSON.parse(memLocal.get(RESEARCH_KEY) || '[]') } catch { return [] }
  })
  const [draft, setDraft]       = useState('')
  const [title, setTitle]       = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTag, setActiveTag]     = useState(null)
  const textRef = useRef(null)

  const persist = (updated) => {
    setNotes(updated)
    memLocal.set(RESEARCH_KEY, JSON.stringify(updated))
  }

  const save = () => {
    if (!draft.trim()) return
    const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean)
    if (editingId) {
      const updated = notes.map(n => n.id === editingId ? { ...n, title: title.trim() || n.title, body: draft.trim(), tags } : n)
      persist(updated)
      setEditingId(null)
    } else {
      const note = {
        id:      Date.now(),
        title:   title.trim() || `Note ${new Date().toLocaleTimeString()}`,
        body:    draft.trim(),
        tags,
        created: new Date().toISOString(),
      }
      persist([note, ...notes])
    }
    setDraft('')
    setTitle('')
    setTagsInput('')
    textRef.current?.focus()
  }

  const startEdit = (note) => {
    setEditingId(note.id)
    setTitle(note.title)
    setDraft(note.body)
    setTagsInput((note.tags || []).join(', '))
    textRef.current?.focus()
  }

  const cancelEdit = () => {
    setEditingId(null)
    setDraft('')
    setTitle('')
    setTagsInput('')
  }

  const remove = (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return
    persist(notes.filter(n => n.id !== id))
    if (editingId === id) cancelEdit()
  }

  const handleKey = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); save() }
  }

  const exportNotes = (format) => {
    let content, mime, ext
    if (format === 'json') {
      content = JSON.stringify(notes, null, 2)
      mime = 'application/json'
      ext = 'json'
    } else {
      content = notes.map(n =>
        `# ${n.title}\n\n**Date:** ${new Date(n.created).toLocaleDateString()}${(n.tags || []).length ? `  \n**Tags:** ${n.tags.join(', ')}` : ''}\n\n${n.body}\n\n---\n`
      ).join('\n')
      mime = 'text/markdown'
      ext = 'md'
    }
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `atlas-research-${new Date().toISOString().slice(0, 10)}.${ext}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Collect all unique tags
  const allTags = [...new Set(notes.flatMap(n => n.tags || []))]

  // Filter notes
  const filtered = notes.filter(n => {
    if (activeTag && !(n.tags || []).includes(activeTag)) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const matchTitle = (n.title || '').toLowerCase().includes(q)
      const matchBody  = (n.body || '').toLowerCase().includes(q)
      const matchTags  = (n.tags || []).some(t => t.toLowerCase().includes(q))
      if (!matchTitle && !matchBody && !matchTags) return false
    }
    return true
  })

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: 0, lineHeight: 1.6 }}>
          Private research board — notes are saved locally. Ctrl+Enter to save.
        </p>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <button
            onClick={() => exportNotes('md')}
            disabled={notes.length === 0}
            title="Export as Markdown"
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              background: notes.length > 0 ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${notes.length > 0 ? 'rgba(0,212,255,0.25)' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 6, padding: '4px 10px',
              color: notes.length > 0 ? '#00D4FF' : 'rgba(255,255,255,0.2)',
              cursor: notes.length > 0 ? 'pointer' : 'default',
              fontSize: 9, fontWeight: 700, letterSpacing: '0.08em',
              fontFamily: 'Space Grotesk, sans-serif', transition: 'all 0.2s',
            }}
          >
            <Download size={10} />
            MD
          </button>
          <button
            onClick={() => exportNotes('json')}
            disabled={notes.length === 0}
            title="Export as JSON"
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              background: notes.length > 0 ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${notes.length > 0 ? 'rgba(0,212,255,0.25)' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 6, padding: '4px 10px',
              color: notes.length > 0 ? '#00D4FF' : 'rgba(255,255,255,0.2)',
              cursor: notes.length > 0 ? 'pointer' : 'default',
              fontSize: 9, fontWeight: 700, letterSpacing: '0.08em',
              fontFamily: 'Space Grotesk, sans-serif', transition: 'all 0.2s',
            }}
          >
            <Download size={10} />
            JSON
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div style={{ position: 'relative', marginBottom: 14 }}>
        <Search size={13} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(57,255,20,0.4)', pointerEvents: 'none' }} />
        <input
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search notes by title, body, or tags..."
          style={{
            width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(57,255,20,0.15)',
            borderRadius: 10, padding: '9px 12px 9px 34px', color: '#fff', fontSize: 12,
            fontFamily: 'Space Grotesk, sans-serif', outline: 'none', transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = 'rgba(57,255,20,0.4)'}
          onBlur={e => e.target.style.borderColor = 'rgba(57,255,20,0.15)'}
        />
      </div>

      {/* Tag filter pills */}
      {allTags.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
          <button
            onClick={() => setActiveTag(null)}
            style={{
              padding: '3px 10px', borderRadius: 20, fontSize: 10, cursor: 'pointer', transition: 'all 0.2s',
              background: activeTag === null ? 'rgba(57,255,20,0.2)' : 'rgba(255,255,255,0.04)',
              border: activeTag === null ? '1px solid rgba(57,255,20,0.5)' : '1px solid rgba(255,255,255,0.08)',
              color: activeTag === null ? '#39FF14' : 'rgba(255,255,255,0.5)',
              fontFamily: 'Space Grotesk, sans-serif',
            }}
          >All</button>
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '3px 10px', borderRadius: 20, fontSize: 10, cursor: 'pointer', transition: 'all 0.2s',
                background: activeTag === tag ? 'rgba(0,212,255,0.2)' : 'rgba(255,255,255,0.04)',
                border: activeTag === tag ? '1px solid rgba(0,212,255,0.5)' : '1px solid rgba(255,255,255,0.08)',
                color: activeTag === tag ? '#00D4FF' : 'rgba(255,255,255,0.5)',
                fontFamily: 'Space Grotesk, sans-serif',
              }}
            >
              <Tag size={9} />
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div style={{
        background: editingId ? 'rgba(0,212,255,0.04)' : 'rgba(57,255,20,0.04)',
        border: `1px solid ${editingId ? 'rgba(0,212,255,0.2)' : 'rgba(57,255,20,0.15)'}`,
        borderRadius: 12, padding: 16, marginBottom: 24,
      }}>
        {editingId && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: '#00D4FF', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              EDITING NOTE
            </span>
            <button
              onClick={cancelEdit}
              style={{
                display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none',
                cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 10,
                fontFamily: 'Space Grotesk, sans-serif',
              }}
            >
              <X size={11} />
              Cancel
            </button>
          </div>
        )}
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Note title (optional)..."
          style={{
            width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8, padding: '8px 12px', color: '#fff', fontSize: 12,
            fontFamily: 'Space Grotesk, sans-serif', outline: 'none', marginBottom: 10,
          }}
          onFocus={e => e.target.style.borderColor = editingId ? 'rgba(0,212,255,0.4)' : 'rgba(57,255,20,0.4)'}
          onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
        />
        <input
          value={tagsInput}
          onChange={e => setTagsInput(e.target.value)}
          placeholder="Tags (comma-separated, e.g. uap, crash-retrieval, whistleblower)..."
          style={{
            width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8, padding: '8px 12px', color: '#fff', fontSize: 12,
            fontFamily: 'Space Grotesk, sans-serif', outline: 'none', marginBottom: 10,
          }}
          onFocus={e => e.target.style.borderColor = editingId ? 'rgba(0,212,255,0.4)' : 'rgba(57,255,20,0.4)'}
          onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
        />
        <textarea
          ref={textRef}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Add a research note, observation, hypothesis, or link... (Ctrl+Enter to save)"
          rows={4}
          style={{
            width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8, padding: '10px 12px', color: '#fff', fontSize: 12, resize: 'vertical',
            fontFamily: 'Space Grotesk, sans-serif', outline: 'none', lineHeight: 1.7,
          }}
          onFocus={e => e.target.style.borderColor = editingId ? 'rgba(0,212,255,0.4)' : 'rgba(57,255,20,0.4)'}
          onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)' }}>{draft.length} chars · {notes.length} saved</span>
          <button
            onClick={save}
            disabled={!draft.trim()}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: draft.trim() ? (editingId ? 'rgba(0,212,255,0.15)' : 'rgba(57,255,20,0.15)') : 'rgba(255,255,255,0.04)',
              border: `1px solid ${draft.trim() ? (editingId ? 'rgba(0,212,255,0.4)' : 'rgba(57,255,20,0.4)') : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 8, padding: '7px 16px',
              color: draft.trim() ? (editingId ? '#00D4FF' : '#39FF14') : 'rgba(255,255,255,0.3)',
              cursor: draft.trim() ? 'pointer' : 'default', fontSize: 12, fontWeight: 600,
              fontFamily: 'Space Grotesk, sans-serif', transition: 'all 0.2s',
            }}
          >
            <Save size={13} />
            {editingId ? 'Update Note' : 'Save Note'}
          </button>
        </div>
      </div>

      {/* Saved notes */}
      {notes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'rgba(255,255,255,0.2)', fontSize: 13 }}>
          No notes yet. Start documenting your research above.
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '30px 20px', color: 'rgba(255,255,255,0.2)', fontSize: 13 }}>
          No notes match your {activeTag ? `tag "${activeTag}"` : 'search'}.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((note, i) => (
            <div
              key={note.id}
              className="hud-card"
              style={{
                background: editingId === note.id ? 'rgba(0,212,255,0.04)' : 'rgba(57,255,20,0.02)',
                border: `1px solid ${editingId === note.id ? 'rgba(0,212,255,0.25)' : 'rgba(57,255,20,0.12)'}`,
                borderLeft: `3px solid ${editingId === note.id ? 'rgba(0,212,255,0.6)' : 'rgba(57,255,20,0.4)'}`,
                borderRadius: 10, padding: '14px 16px',
                animation: `float-in 0.3s ease ${i * 0.03}s both`,
                cursor: 'pointer', transition: 'all 0.2s',
              }}
              onClick={() => startEdit(note)}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#39FF14' }}>{note.title}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)' }}>
                    {new Date(note.created).toLocaleDateString()}
                  </span>
                  <button
                    onClick={e => { e.stopPropagation(); startEdit(note) }}
                    title="Edit note"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(0,212,255,0.4)', display: 'flex', padding: 2 }}
                    onMouseEnter={e => e.currentTarget.style.color = '#00D4FF'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(0,212,255,0.4)'}
                  >
                    <Edit3 size={12} />
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); remove(note.id) }}
                    title="Delete note"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,59,59,0.4)', display: 'flex', padding: 2 }}
                    onMouseEnter={e => e.currentTarget.style.color = '#FF3B3B'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,59,59,0.4)'}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              {(note.tags || []).length > 0 && (
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
                  {note.tags.map(tag => (
                    <span
                      key={tag}
                      onClick={e => { e.stopPropagation(); setActiveTag(activeTag === tag ? null : tag) }}
                      style={{
                        fontSize: 9, color: '#00D4FF', background: 'rgba(0,212,255,0.1)',
                        border: '1px solid rgba(0,212,255,0.2)', borderRadius: 4,
                        padding: '1px 6px', letterSpacing: '0.05em', cursor: 'pointer',
                      }}
                    >{tag}</span>
                  ))}
                </div>
              )}
              <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.6)', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
                {note.body}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Disclosure Timeline ──────────────────────────────────────────────
const TIMELINE = [
  {
    date: 'Jul 8, 1947',
    title: 'Roswell Crash Retrieval',
    desc: 'A US Army Air Force press release announced recovery of a "flying disc" from a ranch near Roswell, NM. Retracted within 24 hours and replaced with a weather balloon explanation — sparking 75+ years of controversy.',
    rating: 'CREDIBLE',
    source: 'https://www.archives.gov/research/military/air-force/ufos',
  },
  {
    date: 'Jul 1952',
    title: 'Washington D.C. UFO Flap',
    desc: 'Objects appeared on radar at Washington National Airport and Andrews AFB on two consecutive weekends. The Air Force scrambled jets but could not intercept. CIA Director Walter Smith convened a classified review.',
    rating: 'CONFIRMED',
    source: 'https://www.history.com/news/ufos-over-washington-dc-1952',
  },
  {
    date: 'Sep 19, 1961',
    title: 'Betty & Barney Hill Abduction',
    desc: 'A New Hampshire couple reported being taken aboard a craft. Under separate hypnosis, both described identical beings and a star map — later matched by astronomer Marjorie Fish to the Zeta Reticuli binary system.',
    rating: 'UNVERIFIED',
    source: 'https://www.history.com/topics/paranormal/the-betty-and-barney-hill-abduction',
  },
  {
    date: 'Apr 6, 1966',
    title: 'Westall UFO Encounter',
    desc: 'Over 200 students and teachers at Westall High School in Melbourne witnessed a silver disc land in an adjacent paddock. Government officials arrived within hours, collected evidence, and warned witnesses to stay silent.',
    rating: 'CREDIBLE',
    source: 'https://en.wikipedia.org/wiki/Westall_UFO_encounter',
  },
  {
    date: 'Nov 5, 1975',
    title: 'Travis Walton Abduction',
    desc: 'A logging crew watched a beam of light strike coworker Travis Walton in Arizona\'s Apache-Sitgreaves National Forest. He disappeared for 5 days. All 6 crew members passed polygraph tests. Walton reappeared near Heber, AZ.',
    rating: 'CREDIBLE',
    source: 'https://www.history.com/topics/paranormal/travis-walton',
  },
  {
    date: 'Dec 26–28, 1980',
    title: 'Rendlesham Forest Incident',
    desc: 'US Air Force personnel at RAF Bentwaters, UK, encountered unexplained lights over multiple nights. Sgt Jim Penniston reportedly touched a landed craft and received binary code telepathically — decoded as geographic coordinates.',
    rating: 'CREDIBLE',
    source: 'https://www.nationalarchives.gov.uk/ufos/',
  },
  {
    date: '1989–1990',
    title: 'Belgian UFO Wave',
    desc: 'Over 2,600 sightings of large silent triangular craft across Belgium. The Air Force scrambled F-16s which radar-locked objects executing impossible maneuvers — 1,000m altitude changes in seconds. Col. De Brouwer held public press conferences confirming the events.',
    rating: 'CONFIRMED',
    source: 'https://en.wikipedia.org/wiki/Belgian_UFO_wave',
  },
  {
    date: 'Mar 13, 1997',
    title: 'Phoenix Lights',
    desc: 'An enormous V-shaped craft was seen by an estimated 10,000+ witnesses across Nevada and Arizona. Governor Fife Symington III publicly mocked the reports — then admitted years later he personally witnessed the object and described it as "otherworldly."',
    rating: 'CONFIRMED',
    source: 'https://www.history.com/news/the-phoenix-lights-20-years-later',
  },
  {
    date: 'Nov 14, 2004',
    title: 'USS Nimitz Tic-Tac Encounter',
    desc: 'Cmdr. David Fravor and Lt. Cmdr. Jim Slaight observed a 40-ft white Tic-Tac shaped object with no flight surfaces off San Diego. It instantly disappeared and was found 60 miles away 60 seconds later — implying ~25,000 mph transit speed.',
    rating: 'CONFIRMED',
    source: 'https://www.nytimes.com/2017/12/16/us/politics/unidentified-aerial-phenomena.html',
  },
  {
    date: '2014–2015',
    title: 'USS Theodore Roosevelt Encounters',
    desc: 'Navy pilots off the US East Coast encountered UAPs on near-daily basis. Objects demonstrated hypersonic speeds, instant acceleration, and the ability to descend from 80,000 ft to the ocean surface. Lt. Ryan Graves described them publicly in 2019.',
    rating: 'CONFIRMED',
    source: 'https://www.nytimes.com/2019/05/26/us/politics/ufo-sightings-navy-pilots.html',
  },
  {
    date: 'Dec 16, 2017',
    title: 'New York Times AATIP Exposé',
    desc: 'The NYT revealed the existence of the Advanced Aerospace Threat Identification Program — a classified $22M Pentagon program running since 2007. The article released the Gimbal and GoFast UAP videos. Former director Luis Elizondo confirmed the program.',
    rating: 'CONFIRMED',
    source: 'https://www.nytimes.com/2017/12/16/us/politics/pentagon-program-ufo-harry-reid.html',
  },
  {
    date: 'Apr 27, 2020',
    title: 'Pentagon Officially Confirms UAP Videos',
    desc: 'The DoD officially released three declassified videos (FLIR1, Gimbal, GoFast) and confirmed they depict unexplained aerial phenomena — the first official acknowledgment that US military captured genuine UAP footage.',
    rating: 'CONFIRMED',
    source: 'https://www.defense.gov/Newsroom/Releases/Release/Article/2165713/',
  },
  {
    date: 'Jun 25, 2021',
    title: 'DNI UAP Report Released',
    desc: 'The Director of National Intelligence released the first unclassified UAP report to Congress: 144 incidents from 2004–2021, 143 unexplained. Five categories identified, including an explicit "Other" category that could not be attributed to any known technology.',
    rating: 'CONFIRMED',
    source: 'https://www.dni.gov/files/ODNI/documents/assessments/Prelimary-Assessment-UAP-20210625.pdf',
  },
  {
    date: 'Jun 2022',
    title: 'NASA UAP Study Announced',
    desc: 'NASA commissioned 16 independent scientists to study UAP data, explicitly including the possibility of non-human origin. The 2023 published report recommended declassified satellite imagery and AI pattern-recognition as next investigative steps.',
    rating: 'CONFIRMED',
    source: 'https://www.nasa.gov/feature/nasa-to-convene-independent-study-on-unidentified-aerial-phenomena',
  },
  {
    date: 'Jul 26, 2023',
    title: 'David Grusch Congressional Testimony',
    desc: 'Decorated intelligence official David Grusch testified under oath before a House subcommittee that the US government possesses "non-human biologics" and intact craft from crash retrieval programs, managed outside Congressional oversight.',
    rating: 'CREDIBLE',
    source: 'https://www.c-span.org/video/?529706-1/ufo-hearing',
  },
  {
    date: 'Jul 26, 2023',
    title: 'Fravor & Graves Testimony',
    desc: 'Cmdr. David Fravor and former F/A-18 pilot Ryan Graves testified publicly about direct encounters. Graves stated UAP contacts occurred "every day" during deployment and that pilots face career repercussions for reporting them.',
    rating: 'CONFIRMED',
    source: 'https://www.c-span.org/video/?529706-1/ufo-hearing',
  },
  {
    date: 'Dec 2024',
    title: 'UAP Disclosure Act Passes',
    desc: 'Congress passed the UAP Disclosure Act in the 2025 NDAA, mandating transfer of all UAP materials to the National Archives and establishing a review board with authority to override Presidential classification — modeled on the JFK Records Act.',
    rating: 'CONFIRMED',
    source: 'https://www.congress.gov/bill/118th-congress/senate-bill/3800',
  },
  {
    date: 'Dec 2024',
    title: 'Immaculate Constellation Disclosed',
    desc: 'The Debrief reported on a classified multi-decade program called "Immaculate Constellation" involving UAP surveillance and retrieval, allegedly operating entirely outside Congressional oversight since the Cold War era.',
    rating: 'CREDIBLE',
    source: 'https://thedebrief.org',
  },
  {
    date: 'Feb 2025',
    title: 'Anna Paulina Luna Hearings',
    desc: 'Representative Anna Paulina Luna convened classified briefings referencing a compartmented program called "The Book of Enoch" — allegedly involving non-human intelligence contact protocols. Witnesses described "non-human craft and materials" in US custody.',
    rating: 'CREDIBLE',
    source: 'https://www.congress.gov',
  },
  {
    date: '2026',
    title: 'Ongoing Congressional Investigations',
    desc: 'Multiple House and Senate committees continue investigating UAP programs, focusing on crash retrievals, reverse engineering, and non-human biologics. Intelligence community whistleblowers continue to come forward under protected testimony provisions.',
    rating: 'CONFIRMED',
    source: 'https://www.congress.gov',
  },
]

const RATING_STYLE = {
  CONFIRMED:  { color: '#39FF14', bg: 'rgba(57,255,20,0.1)',   border: 'rgba(57,255,20,0.3)' },
  CREDIBLE:   { color: '#00D4FF', bg: 'rgba(0,212,255,0.1)',   border: 'rgba(0,212,255,0.3)' },
  UNVERIFIED: { color: '#FF6B35', bg: 'rgba(255,107,53,0.1)',  border: 'rgba(255,107,53,0.3)' },
}

// ── Recent Sightings (live-ish) ─────────────────────────────────────
const SAMPLE_SIGHTINGS = [
  { id: 1, date: '2026-03-24', location: 'Phoenix, AZ',      shape: 'Triangle', duration: '~4 min',  summary: 'Three lights in triangular formation, silent, slow-moving westward before vanishing.', confidence: 'Unverified' },
  { id: 2, date: '2026-03-22', location: 'Portland, OR',     shape: 'Orb',      duration: '~1 min',  summary: 'Bright orange orb hovering over the Willamette River, split into two and accelerated upward.', confidence: 'Unverified' },
  { id: 3, date: '2026-03-19', location: 'Miami, FL',        shape: 'Disk',     duration: '~8 min',  summary: 'Metallic disc observed by multiple witnesses near MIA approach corridor. FAA notified.', confidence: 'Multiple witnesses' },
  { id: 4, date: '2026-03-17', location: 'Albuquerque, NM',  shape: 'Unknown',  duration: '~30 sec', summary: 'Erratic movement, right-angle turns at high speed. No sound. Disappeared in clear sky.', confidence: 'Single witness' },
  { id: 5, date: '2026-03-14', location: 'San Diego, CA',    shape: 'Cylinder', duration: '~2 min',  summary: 'Cylindrical object paralleling coastline at low altitude. Observed from Navy pier.', confidence: 'Multiple witnesses' },
  { id: 6, date: '2026-03-10', location: 'Chicago, IL',      shape: 'Chevron',  duration: '~6 min',  summary: 'V-shaped craft with dim orange lights along leading edge. Silent. Heading northeast.', confidence: 'Unverified' },
]

const SHAPE_COLORS = {
  Triangle: '#39FF14', Orb: '#FFD700', Disk: '#00D4FF',
  Unknown: '#FF6B35', Cylinder: '#8B5CF6', Chevron: '#FF3B3B',
}

// ── UAP News Feed ─────────────────────────────────────────────────────
const UAP_FEEDS = [
  { label: 'The Debrief',      url: 'https://thedebrief.org/feed/',                              color: '#00D4FF' },
  { label: 'Liberation Times', url: 'https://www.liberationtimes.com/feed/',                      color: '#39FF14' },
  { label: 'The Black Vault',  url: 'https://www.theblackvault.com/documentdb/feed/',             color: '#8B5CF6' },
  { label: 'Space.com',        url: 'https://www.space.com/feeds/all',                           color: '#FFD700' },
]

function useUapNews() {
  const [articles, setArticles] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const results = await Promise.allSettled(
        UAP_FEEDS.map(feed =>
          fetchFeed(feed.url)
            .then(items => items.slice(0, 5).map(item => ({
              title:   item.title || 'Untitled',
              link:    item.link || '#',
              pubDate: item.pubDate,
              snippet: (item.description || '')
                .replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 200) + '…',
              source:  feed.label,
              color:   feed.color,
            })))
        )
      )
      const all = results
        .filter(r => r.status === 'fulfilled')
        .flatMap(r => r.value)
        .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate))
        .slice(0, 16)
      setArticles(all)
      if (all.length === 0) setError('All feed sources unavailable — try again shortly')
    } catch {
      setError('Unable to load feeds — check your connection')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])
  return { articles, loading, error, reload: load }
}

// ── Main Component ────────────────────────────────────────────────────
export default function UnknownPage() {
  const [filter,     setFilter]    = useState('all')
  const [activeTab,  setActiveTab] = useState('timeline')
  const [selectedArticle, setSelectedArticle] = useState(null)
  const { articles, loading: newsLoading, error: newsError, reload } = useUapNews()
  const { toggle, isSaved } = useBookmarks()

  const shapes   = ['all', ...new Set(SAMPLE_SIGHTINGS.map(s => s.shape))]
  const filtered = filter === 'all' ? SAMPLE_SIGHTINGS : SAMPLE_SIGHTINGS.filter(s => s.shape === filter)

  const TABS = [
    { id: 'timeline',  label: '⏱ DISCLOSURE' },
    { id: 'news',      label: '📡 INTEL FEED' },
    { id: 'sightings', label: '👁 SIGHTINGS'  },
    { id: 'research',  label: '📋 RESEARCH'   },
  ]

  return (
    <div
      className="grid-bg"
      style={{ height: '100%', overflow: 'auto', padding: '24px 24px 100px', color: '#fff', fontFamily: 'Space Grotesk, sans-serif', position: 'relative' }}
    >
      <div className="scan-line" />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#39FF14', boxShadow: '0 0 8px #39FF14', animation: 'pulse-dot 2s ease-in-out infinite' }} />
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#39FF14', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            UAP / UNKNOWN
          </h1>
        </div>
        <div style={{ fontSize: 10, color: 'rgba(57,255,20,0.6)', background: 'rgba(57,255,20,0.06)', border: '1px solid rgba(57,255,20,0.2)', borderRadius: 6, padding: '4px 10px', letterSpacing: '0.1em' }}>
          ATLAS INTEL
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '9px 18px', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', cursor: 'pointer',
              background: 'none', border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid #39FF14' : '2px solid transparent',
              color: activeTab === tab.id ? '#39FF14' : 'rgba(255,255,255,0.35)',
              transition: 'all 0.2s', textTransform: 'uppercase',
            }}
          >{tab.label}</button>
        ))}
      </div>

      {/* ── DISCLOSURE TIMELINE ── */}
      {activeTab === 'timeline' && (
        <div>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginBottom: 24, lineHeight: 1.6 }}>
            Chronological record of {TIMELINE.length} significant UAP events — from Roswell to 2026 Congressional hearings.
          </p>
          <div style={{ position: 'relative', paddingLeft: 26 }}>
            <div style={{ position: 'absolute', left: 8, top: 0, bottom: 0, width: 2, background: 'linear-gradient(to bottom, rgba(57,255,20,0.8), rgba(0,212,255,0.5), rgba(57,255,20,0.1))', borderRadius: 1 }} />
            {TIMELINE.map((event, i) => {
              const rs = RATING_STYLE[event.rating]
              return (
                <div
                  key={i}
                  className="hud-card"
                  style={{
                    position: 'relative', marginBottom: 14,
                    background: 'rgba(255,255,255,0.025)',
                    border: `1px solid rgba(0,212,255,0.1)`,
                    borderRadius: 10, padding: '14px 16px',
                    boxShadow: '0 0 12px rgba(0,212,255,0.04)',
                    animation: `float-in 0.4s ease ${i * 0.025}s both`,
                  }}
                >
                  <div style={{ position: 'absolute', left: -22, top: 14, width: 10, height: 10, borderRadius: '50%', background: rs.color, boxShadow: `0 0 8px ${rs.color}` }} />
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 3 }}>{event.title}</div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.06em' }}>{event.date}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', color: rs.color, background: rs.bg, border: `1px solid ${rs.border}`, borderRadius: 4, padding: '2px 7px' }}>
                        {event.rating}
                      </span>
                      {event.source && (
                        <a href={event.source} target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(0,212,255,0.4)', display: 'flex' }}>
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>{event.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── UAP NEWS FEED ── */}
      {activeTab === 'news' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', lineHeight: 1.5, margin: 0 }}>
              Live UAP intelligence from The Debrief, Liberation Times, The Black Vault & Space.com
            </p>
            <button onClick={reload} title="Refresh" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex', padding: 4 }}>
              <RefreshCw size={13} />
            </button>
          </div>

          {newsLoading && (
            <div style={{ textAlign: 'center', padding: 40, color: 'rgba(57,255,20,0.5)' }}>
              <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', animation: 'pulse-dot 1.5s infinite' }}>
                ◈ ACQUIRING SIGNAL…
              </div>
            </div>
          )}

          {newsError && !newsLoading && (
            <div style={{ padding: 16, background: 'rgba(255,107,53,0.06)', border: '1px solid rgba(255,107,53,0.2)', borderRadius: 10, marginBottom: 16 }}>
              <p style={{ margin: '0 0 10px', fontSize: 12, color: 'rgba(255,107,53,0.7)' }}>{newsError} — Visit directly:</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {UAP_FEEDS.map(f => (
                  <a key={f.label} href={f.url.replace('/feed/', '').replace('/feed', '').replace('/feeds/all', '')}
                    target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 11, color: f.color, background: `${f.color}10`, border: `1px solid ${f.color}30`, borderRadius: 6, padding: '4px 10px', textDecoration: 'none' }}>
                    {f.label} ↗
                  </a>
                ))}
              </div>
            </div>
          )}

          {!newsLoading && articles.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {articles.map((article, i) => {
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
                      animation: `float-in 0.35s ease ${i * 0.03}s both`,
                      transition: 'background 0.15s', cursor: 'pointer',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.025)'}
                    onClick={() => setSelectedArticle(article)}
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
                      >
                        {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── RECENT SIGHTINGS ── */}
      {activeTab === 'sightings' && (
        <div>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginBottom: 16, lineHeight: 1.5 }}>
            Recent civilian reports. Unverified — cross-reference ADS-B/FlightAware before drawing conclusions.
          </p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
            {shapes.map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                style={{
                  padding: '4px 12px', borderRadius: 20, fontSize: 11, cursor: 'pointer', transition: 'all 0.2s',
                  background: filter === s ? 'rgba(57,255,20,0.2)' : 'rgba(255,255,255,0.04)',
                  border: filter === s ? '1px solid rgba(57,255,20,0.5)' : '1px solid rgba(255,255,255,0.08)',
                  color: filter === s ? '#39FF14' : 'rgba(255,255,255,0.5)', textTransform: 'capitalize',
                }}
              >{s}</button>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map((s, i) => {
              const color = SHAPE_COLORS[s.shape] || '#39FF14'
              return (
                <div
                  key={s.id}
                  className="hud-card"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: `1px solid ${color}18`,
                    borderLeft: `3px solid ${color}`,
                    borderRadius: 10, padding: '14px 16px',
                    boxShadow: `0 0 10px ${color}06`,
                    animation: `float-in 0.4s ease ${i * 0.05}s both`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color, background: `${color}18`, padding: '2px 8px', borderRadius: 4 }}>{s.shape}</span>
                      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{s.duration}</span>
                    </div>
                    <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', whiteSpace: 'nowrap' }}>{s.date}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <MapPin size={11} color="rgba(255,255,255,0.3)" />
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>{s.location}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6 }}>{s.summary}</p>
                  <div style={{ marginTop: 8, fontSize: 10, color: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <AlertTriangle size={9} />
                    {s.confidence}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── RESEARCH BOARD ── */}
      {activeTab === 'research' && <ResearchBoard />}

      {/* Article reader modal */}
      {selectedArticle && (
        <div
          onClick={() => setSelectedArticle(null)}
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
              background: 'rgba(6,6,16,0.99)', border: '1px solid rgba(57,255,20,0.2)',
              borderRadius: 14, padding: '28px', maxWidth: 680, width: '100%',
              maxHeight: '80vh', overflow: 'auto',
              boxShadow: '0 0 40px rgba(57,255,20,0.08), 0 24px 60px rgba(0,0,0,0.9)',
              animation: 'float-in 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <span style={{
                fontSize: 9, fontWeight: 700, color: selectedArticle.color,
                background: `${selectedArticle.color}18`, border: `1px solid ${selectedArticle.color}30`,
                borderRadius: 4, padding: '2px 8px', letterSpacing: '0.08em',
              }}>{selectedArticle.source}</span>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginLeft: 'auto' }}>
                {selectedArticle.pubDate ? new Date(selectedArticle.pubDate).toLocaleDateString() : ''}
              </span>
              <button
                onClick={() => toggle(selectedArticle)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: isSaved(selectedArticle.link) ? '#FFD700' : 'rgba(255,255,255,0.35)', display: 'flex' }}
              >
                {isSaved(selectedArticle.link) ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
              </button>
              <button
                onClick={() => setSelectedArticle(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 20, lineHeight: 1, padding: '0 4px' }}
              >×</button>
            </div>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: '#fff', lineHeight: 1.4, marginBottom: 16 }}>
              {selectedArticle.title}
            </h2>
            {selectedArticle.snippet && (
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', lineHeight: 1.85, marginBottom: 24 }}>
                {selectedArticle.snippet}
              </p>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <a
                href={selectedArticle.link}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '10px 20px', borderRadius: 8,
                  background: 'rgba(57,255,20,0.08)', border: '1px solid rgba(57,255,20,0.25)',
                  color: '#39FF14', textDecoration: 'none', fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(57,255,20,0.15)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(57,255,20,0.08)'}
              >
                <ExternalLink size={14} />
                Read Full Article
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
