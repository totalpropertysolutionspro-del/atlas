// Module-scoped in-memory key/value store used as a drop-in replacement
// for browser storage. Session-only persistence is fine for this app.
const local = new Map()
const session = new Map()

export const memLocal = {
  get(key)         { return local.has(key) ? local.get(key) : null },
  set(key, value)  { local.set(key, value) },
  remove(key)      { local.delete(key) },
  clear()          { local.clear() },
}

export const memSession = {
  get(key)         { return session.has(key) ? session.get(key) : null },
  set(key, value)  { session.set(key, value) },
  remove(key)      { session.delete(key) },
  clear()          { session.clear() },
}
