/**
 * The rapid round — ten quick judgements from the same scenario shelf.
 * Only first messages are used (fast by design); the queue mixes genuine
 * and false so the lesson is spotting safety, not just suspecting danger.
 * Seeded by time + play history, so repeats are rare but the mode is endless.
 */
import type { Scenario } from './types'

export interface RoundPlan {
  queue: Scenario[]
  /** ids answered wrongly last round — always re-queued, so mistakes get a second lesson. */
  retry: string[]
}

function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Date + play count gives a stable-per-day seed that still moves between rounds. */
function seed(roundsPlayed: number): () => number {
  const d = new Date()
  let x = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate() + roundsPlayed * 7919 + 1
  return () => {
    x = (x * 1103515245 + 12345) & 0x7fffffff
    return x / 0x7fffffff
  }
}

export function buildRound(all: Scenario[], size = 10, roundsPlayed = 0, lastWrong: string[] = []): RoundPlan {
  if (all.length === 0) return { queue: [], retry: [] }
  const rand = seed(roundsPlayed)
  const byId = new Map(all.map((s) => [s.id, s]))
  const retryPicks = lastWrong.map((id) => byId.get(id)).filter((x): x is Scenario => !!x)
  const pool = all.filter((s) => !lastWrong.includes(s.id))
  const scamPool = shuffle(pool.filter((s) => !s.genuine), rand)
  const realPool = shuffle(pool.filter((s) => s.genuine), rand)
  // Roughly a third should be genuine, when the shelf allows it.
  const wantReal = Math.min(realPool.length, Math.max(2, Math.round((size - retryPicks.length) * 0.3)))
  const wantScam = size - retryPicks.length - wantReal
  const picked = shuffle([...retryPicks, ...scamPool.slice(0, wantScam), ...realPool.slice(0, wantReal)], rand)
  return { queue: picked, retry: retryPicks.map((s) => s.id) }
}
