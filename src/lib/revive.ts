/**
 * Freshness of a habit.
 * The site’s teaching is honest about memory — a lesson learned once decays,
 * and the reminder police use (verify through your own door) works only while
 * it is recent. This module reads the player’s own chronology — first-flag
 * category, last answer, and how safe it went — and says which named tricks
 * are warm, which are fading, and which deserve a five-minute Revive round.
 * Pure functions: unit-testable without a browser, exported for Progress,
 * Academy and The Pause Room to read the same clock.
 */
import type { ScenarioAttempt, Scenario } from '@/game/types'
import { glossaryForFlag } from '@/lib/glossary'

export type TopicState = {
  id: string
  term: string
  rooms: number
  lastPlayed?: string
  lastSafe?: boolean
  seen: number
  risky: number
  /** days since the last attempt at this topic, or null if never */
  staleDays: number | null
  /** unmet | warm | settling | fading | revive */
  status: 'unmet' | 'warm' | 'settling' | 'fading' | 'revive'
}

const DAY = 86400000
const now = () => Date.now()

export function topicOf(sc: Scenario): string | undefined {
  for (const f of sc.flags) {
    const g = glossaryForFlag(f)
    if (g) return g.id
  }
  return undefined
}

/** Score every dictionary topic that has rooms behind it, from the player’s attempts. */
export function topicFreshness(attempts: ScenarioAttempt[], scenarios: Scenario[]): TopicState[] {
  const byId = new Map(scenarios.map((s) => [s.id, s]))
  const topics = new Map<string, TopicState>()
  const termOf = new Map<string, string>()
  for (const sc of scenarios) {
    for (const f of sc.flags) {
      const g = glossaryForFlag(f)
      if (g) termOf.set(g.id, g.term)
    }
  }
  // rooms per topic (by first mapped flag, so each room counts once)
  const roomIds = new Map<string, Set<string>>()
  for (const sc of scenarios) {
    const t = topicOf(sc)
    if (!t) continue
    if (!roomIds.has(t)) roomIds.set(t, new Set())
    roomIds.get(t)!.add(sc.id)
  }
  for (const [id, set] of roomIds) topics.set(id, { id, term: termOf.get(id) ?? id, rooms: set.size, seen: 0, risky: 0, staleDays: null, status: 'unmet' })

  // fold in the attempts
  for (const a of attempts) {
    const sc = byId.get(a.scenarioId)
    if (!sc) continue
    const t = topicOf(sc)
    if (!t) continue
    const cur = topics.get(t)!
    cur.seen++
    if (a.outcome === 'risky') cur.risky++
    if (!cur.lastPlayed || a.attemptedAt > cur.lastPlayed) {
      cur.lastPlayed = a.attemptedAt
      cur.lastSafe = a.outcome === 'safe'
    }
  }
  for (const cur of topics.values()) {
    if (!cur.lastPlayed) { cur.staleDays = null; cur.status = 'unmet'; continue }
    const days = Math.floor((now() - new Date(cur.lastPlayed).getTime()) / DAY)
    cur.staleDays = Math.max(0, days)
    cur.status = days <= 14 ? 'warm' : days <= 45 ? 'settling' : days <= 90 ? 'fading' : 'revive'
    // a risky last answer ages the topic a grade faster — the lapse, not the clock
    if (cur.lastSafe === false && cur.status !== 'warm') cur.status = cur.status === 'settling' ? 'fading' : 'revive'
  }
  return [...topics.values()].sort((a, b) => (b.staleDays ?? 999) - (a.staleDays ?? 999) || b.risky - a.risky)
}

/**
 * Rooms for a Revive round: every room of the given fading topics, padded
 * with other oldest-risk rooms up to `size`. Empty when nothing needs reviving.
 */
export function reviveQueue(all: Scenario[], freshness: TopicState[], size = 10): Scenario[] {
  const weak = freshness.filter((f) => f.status === 'revive' || f.status === 'fading' || (f.risky > 0 && f.status === 'settling'))
  if (weak.length === 0) return []
  const byId = new Map(all.map((s) => [s.id, s]))
  const picked: Scenario[] = []
  const has = new Set<string>()
  for (const t of weak) {
    for (const id of all.filter((sc) => topicOf(sc) === t.id).map((sc) => sc.id)) {
      if (picked.length >= size) return picked
      if (has.has(id)) continue
      const sc = byId.get(id)
      if (sc && !sc.genuine) { picked.push(sc); has.add(id) }
    }
  }
  // pad with genuine rooms so the round still trains recognition, not dread
  for (const sc of all) {
    if (picked.length >= size) break
    if (!has.has(sc.id) && sc.genuine) { picked.push(sc); has.add(sc.id) }
  }
  return picked
}
