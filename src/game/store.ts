import { create } from 'zustand'
import { scenarios } from './scenarios'
import { START_SAVINGS, type Outcome, type Result, type ScenarioAttempt, flatChoices } from './types'
import { updateProgress } from '@/modules/progress'
import { readDailyLog, writeDailyLog } from './daily'

export type Phase = 'menu' | 'arrive' | 'message' | 'result' | 'summary'

const RESULTS_KEY = 'tam:game:results'
const FIRSTS_KEY = 'tam:game:firsts'
const SETTINGS_KEY = 'tam:game:settings'
const ATTEMPTS_KEY = 'tam:game:attempts'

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

interface GameState {
  phase: Phase
  scenarioId: string | null
  results: Record<string, Result>
  firsts: Record<string, Outcome>
  attempts: ScenarioAttempt[]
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
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
}

export const useGame = create<GameState>((set, get) => ({
  phase: 'menu',
  scenarioId: null,
  results: read<Record<string, Result>>(RESULTS_KEY, {}),
  firsts: read<Record<string, Outcome>>(FIRSTS_KEY, {}),
  attempts: readList<ScenarioAttempt>(ATTEMPTS_KEY),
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
    write(RESULTS_KEY, {}); write(FIRSTS_KEY, {}); write(ATTEMPTS_KEY, [])
    set({ results: {}, firsts: {}, attempts: [], phase: 'menu', scenarioId: null, hintShown: false, hintUsedThisTurn: false })
  },
  showHint: () => set({ hintShown: true, hintUsedThisTurn: true }),
  // Today's pause kept: the day is logged once, and the habit record survives “Play again”.
  markDaily: (key) => {
    const s = get()
    if (s.daily.includes(key)) return
    const daily = [...s.daily, key]
    writeDailyLog(daily)
    set({ daily })
    updateProgress((p) => ({ ...p, daily: Array.from(new Set([...(p.daily ?? []), key])) }))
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

