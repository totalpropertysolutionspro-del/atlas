// In-memory shims for browser APIs blocked in the preview iframe:
// localStorage, sessionStorage, indexedDB, Pointer Lock, Fullscreen.
// This file must be imported FIRST in the entrypoint, before any other
// imports, so third-party libs see the shimmed globals at import time.

function createMemoryStorage() {
  const store = new Map()
  return {
    get length() { return store.size },
    key(i) {
      const keys = Array.from(store.keys())
      return i >= 0 && i < keys.length ? keys[i] : null
    },
    getItem(k) {
      const key = String(k)
      return store.has(key) ? store.get(key) : null
    },
    setItem(k, v) { store.set(String(k), String(v)) },
    removeItem(k) { store.delete(String(k)) },
    clear() { store.clear() },
  }
}

function install() {
  if (typeof window === 'undefined') return

  // Replace storages with in-memory versions. Use defineProperty so we can
  // override even if the browser's own storage is non-writable but throwing.
  const memLocal = createMemoryStorage()
  const memSession = createMemoryStorage()

  try {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() { return memLocal },
    })
  } catch {
    try { window.localStorage = memLocal } catch {}
  }

  try {
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      get() { return memSession },
    })
  } catch {
    try { window.sessionStorage = memSession } catch {}
  }

  // Stub indexedDB so any feature detection returns a harmless object
  // without ever opening a real DB.
  const stubIDB = {
    open() {
      const req = { result: null, error: null, onsuccess: null, onerror: null }
      setTimeout(() => { req.onerror && req.onerror({ target: req }) }, 0)
      return req
    },
    deleteDatabase() {
      const req = { onsuccess: null, onerror: null }
      setTimeout(() => { req.onsuccess && req.onsuccess({ target: req }) }, 0)
      return req
    },
    databases() { return Promise.resolve([]) },
    cmp() { return 0 },
  }
  try {
    Object.defineProperty(window, 'indexedDB', {
      configurable: true,
      get() { return stubIDB },
    })
  } catch {
    try { window.indexedDB = stubIDB } catch {}
  }

  // No-op fullscreen / pointer-lock on Element and Document prototypes so
  // any dependency that calls them silently does nothing.
  const noop = () => {}
  const asyncNoop = () => Promise.resolve()

  if (typeof Element !== 'undefined' && Element.prototype) {
    const ep = Element.prototype
    try { ep.requestFullscreen = asyncNoop } catch {}
    try { ep.webkitRequestFullscreen = noop } catch {}
    try { ep.webkitRequestFullScreen = noop } catch {}
    try { ep.mozRequestFullScreen = noop } catch {}
    try { ep.msRequestFullscreen = noop } catch {}
    try { ep.requestPointerLock = noop } catch {}
  }

  if (typeof Document !== 'undefined' && Document.prototype) {
    const dp = Document.prototype
    try { dp.exitFullscreen = asyncNoop } catch {}
    try { dp.webkitExitFullscreen = noop } catch {}
    try { dp.mozCancelFullScreen = noop } catch {}
    try { dp.msExitFullscreen = noop } catch {}
    try { dp.exitPointerLock = noop } catch {}
  }
}

install()
