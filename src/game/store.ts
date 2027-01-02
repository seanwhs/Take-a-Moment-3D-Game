import { create } from 'zustand'
import { scenarios } from './scenarios'
import { START_SAVINGS, type Medal, type Outcome, type Result, type RoundRecord, type ScenarioAttempt, flatChoices } from './types'
import { updateProgress } from '@/modules/progress'
import { readDailyLog, writeDailyLog } from './daily'

export type Phase = 'menu' | 'arrive' | 'message' | 'result' | 'summary'

const RESULTS_KEY = 'tam:game:results'
const FIRSTS_KEY = 'tam:game:firsts'
const SETTINGS_KEY = 'tam:game:settings'
const ATTEMPTS_KEY = 'tam:game:attempts'
const ROUNDS_KEY = 'tam:game:rounds'

function read<T>(key: string, fallback: T): T {
  try { return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') } } catch { return fallback }
}
function readList<T>(key: string): T[] {
  try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : [] } catch { return [] }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode */ }
}

interface Settings { textOnly: boolean; low: boolean; sound: boolean }
const CAT_KEY = 'tam:game:cat'

interface GameState {
  phase: Phase
  scenarioId: string | null
  results: Record<string, Result>
  firsts: Record<string, Outcome>
  attempts: ScenarioAttempt[]
  /** Completed rapid rounds, oldest first (last 50 kept). */
  rounds: RoundRecord[]
  /** Times the armchair cat has been greeted (a kindness counter, nothing more). */
  hellos: number
  /** Local calendar days on which a scenario was finished (Today's pause). */
  daily: string[]
  hintUsedThisTurn: boolean
  hintShown: boolean
  settings: Settings
  start: (id: string) => void
  open: () => void
  choose: (choiceId: string) => void
  retry: () => void
  next: () => void
  toMenu: () => void
  resetAll: () => void
  showHint: () => void
  markDaily: (key: string) => void
  recordRound: (rec: RoundRecord) => void
  petCat: () => void
  markAnatomy: (st: { done: string[]; score: number; attempts: number }) => void
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
}

export const useGame = create<GameState>((set, get) => ({
  phase: 'menu',
  scenarioId: null,
  results: read<Record<string, Result>>(RESULTS_KEY, {}),
  firsts: read<Record<string, Outcome>>(FIRSTS_KEY, {}),
  attempts: readList<ScenarioAttempt>(ATTEMPTS_KEY),
  rounds: readList<RoundRecord>(ROUNDS_KEY),
  hellos: (() => { const n = parseInt(localStorage.getItem(CAT_KEY) || '0', 10); return Number.isFinite(n) ? n : 0 })(),
  daily: readDailyLog(),
  hintUsedThisTurn: false,
  hintShown: false,
  settings: read<Settings>(SETTINGS_KEY, { textOnly: false, low: false, sound: true }),

  start: (id) => set({ scenarioId: id, phase: 'arrive', hintShown: false, hintUsedThisTurn: false }),
  open: () => set({ phase: 'message' }),
  choose: (choiceId) => {
    const s = scenarios.find((x) => x.id === get().scenarioId)
    const c = flatChoices(s?.choices ?? []).find((x) => x.id === choiceId)
    if (!s || !c) return
    const hintUsed = get().hintUsedThisTurn
    const result = { choiceId, outcome: c.outcome, loss: c.outcome === 'risky' ? c.loss ?? 0 : 0 }
    const results = { ...get().results, [s.id]: result }
    const attempts = [...get().attempts, { scenarioId: s.id, ...result, hintUsed, attemptedAt: new Date().toISOString() }]
    write(RESULTS_KEY, results)
    write(ATTEMPTS_KEY, attempts)
    // Preserve the first-ever outcome; retries must not rewrite it.
    const firsts = get().firsts[s.id] ? get().firsts : { ...get().firsts, [s.id]: c.outcome }
    write(FIRSTS_KEY, firsts)
    // Mirror into the site-wide learning progress so My Progress sees the 3D room too.
    updateProgress((p) => ({
      ...p,
      attempts: [...p.attempts, { scenarioId: s.id, safe: c.outcome === 'safe', date: new Date().toISOString(), source: 'pause-room', label: s.title }],
    }))
    set({ results, firsts, attempts, phase: 'result' })
  },
  retry: () => {
    const id = get().scenarioId
    if (!id) return
    // Keep the previous result visible in progress while starting a fresh attempt.
    set({ phase: 'arrive', hintShown: false, hintUsedThisTurn: false })
  },
  next: () => {
    const { results, scenarioId } = get()
    const i = scenarios.findIndex((s) => s.id === scenarioId)
    const after = [...scenarios.slice(i + 1), ...scenarios.slice(0, i)].find((s) => !results[s.id])
    if (after) set({ scenarioId: after.id, phase: 'arrive', hintShown: false, hintUsedThisTurn: false })
    else set({ phase: 'summary' })
  },
  toMenu: () => set({ phase: 'menu', scenarioId: null }),
  resetAll: () => {
    write(RESULTS_KEY, {}); write(FIRSTS_KEY, {}); write(ATTEMPTS_KEY, []); write(ROUNDS_KEY, [])
    set({ results: {}, firsts: {}, attempts: [], rounds: [], phase: 'menu', scenarioId: null, hintShown: false, hintUsedThisTurn: false })
  },
  showHint: () => set({ hintShown: true, hintUsedThisTurn: true }),
  // Rapid round: the score is kept, mirrored once into the site-wide progress.
  recordRound: (rec) => {
    const rounds = [...get().rounds, rec].slice(-50)
    write(ROUNDS_KEY, rounds)
    set({ rounds })
    updateProgress((p) => ({
      ...p,
      roundsPlayed: (p.roundsPlayed ?? 0) + 1,
      roundsBest: Math.max(p.roundsBest ?? 0, rec.correct),
    }))
  },
  // Today's pause kept: the day is logged once, and the habit record survives “Play again”.
  markDaily: (key) => {
    const s = get()
    if (s.daily.includes(key)) return
    const daily = [...s.daily, key]
    writeDailyLog(daily)
    set({ daily })
    updateProgress((p) => ({ ...p, daily: Array.from(new Set([...(p.daily ?? []), key])) }))
  },
  markAnatomy: (st) => {
    updateProgress((p) => ({ ...p, anatomy: { done: st.done.length, attempts: st.attempts } }))
  },
  petCat: () => {
    const hellos = get().hellos + 1
    try { localStorage.setItem(CAT_KEY, String(hellos)) } catch { /* private mode */ }
    set({ hellos })
  },
  setSetting: (k, v) => {
    const settings = { ...get().settings, [k]: v }
    write(SETTINGS_KEY, settings)
    set({ settings })
  },
}))

export const totalLoss = (results: Record<string, Result>) =>
  Object.values(results).reduce((n, r) => n + r.loss, 0)
export const savingsOf = (results: Record<string, Result>) => START_SAVINGS - totalLoss(results)

/** First-time safety, in scenario order: how many did the player get right with no hint? */
export const unpromptedSafe = (firsts: Record<string, Outcome>, attempts: ScenarioAttempt[]) => {
  const usedHint = new Set(attempts.filter((a) => a.hintUsed).map((a) => a.scenarioId))
  return Object.entries(firsts).filter(([id, o]) => o === 'safe' && !usedHint.has(id)).length
}

/** Longest run of safe outcomes ever recorded in the room (chronological order). */
export const bestPauseStreak = (attempts: ScenarioAttempt[]) => {
  let best = 0, cur = 0
  for (const a of attempts) { cur = a.outcome === 'safe' ? cur + 1 : 0; if (cur > best) best = cur }
  return best
}


/** Best rapid-round score ever (correct out of ten). */
export const bestRound = (rounds: RoundRecord[]) => rounds.reduce((n, r) => Math.max(n, r.correct), 0)

/**
 * The Pause Room medal. Bronze: you have been around the room.
 * Silver: you pause without reaching for the hint. Gold: the habit is built —
 * every scenario played, mostly unaided, and a strong rapid round to prove the reflex.
 */
export const medalOf = (
  results: Record<string, Result>,
  firsts: Record<string, Outcome>,
  attempts: ScenarioAttempt[],
  rounds: RoundRecord[],
  total: number,
): Medal => {
  const played = Object.keys(results).length
  const quiet = unpromptedSafe(firsts, attempts)
  const all = total > 0 && played >= total
  const best = bestRound(rounds)
  if (all && quiet >= Math.ceil(total * 0.7) && rounds.length > 0 && best >= 8) return 'gold'
  if (played >= Math.ceil(total * 0.4) && quiet >= Math.ceil(total * 0.25)) return 'silver'
  if (played >= 4) return 'bronze'
  return null
}
