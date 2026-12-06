const seen = new Set<string>()

/** Returns true only the first time `key` is seen in this page load. */
export function once(key: string): boolean {
  if (seen.has(key)) return false
  seen.add(key)
  return true
}

/** Returns true only the first time `key` is seen in this browser session. */
export function oncePerSession(key: string): boolean {
  if (typeof window === 'undefined') return true
  try {
    const storageKey = `dv:t:${key}`
    if (window.sessionStorage.getItem(storageKey) === '1') return false
    window.sessionStorage.setItem(storageKey, '1')
    return true
  } catch {
    // sessionStorage may be unavailable (private mode / blocked). Fall back to per-page-load.
    return once(key)
  }
}
