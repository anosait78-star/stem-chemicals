const WINDOW = 10 * 60 * 1000
const LIMIT = 10
const MAX_KEYS = 10_000

const hits = new Map<string, number[]>()

/**
 * At most 10 submissions per address every 10 minutes. Kept in memory, which fits one server.
 * Nginx must set X-Real-IP itself, so visitors cannot invent it (see deploy/ in phase 7).
 */
export function tooManyRequests(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW)
  if (recent.length >= LIMIT) return true
  if (hits.size >= MAX_KEYS) {
    for (const [other, times] of hits) if (now - times[times.length - 1] >= WINDOW) hits.delete(other)
    if (hits.size >= MAX_KEYS) hits.clear()
  }
  hits.set(key, [...recent, now])
  return false
}
