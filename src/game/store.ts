import { create } from 'zustand'
import { scenarios } from './scenarios'
import { START_SAVINGS, type Outcome, type Result, type ScenarioAttempt, flatChoices } from './types'

export type Phase = 'menu' | 'arrive' | 'message' | 'result' | 'summary'

const RESULTS_KEY = 'tam:game:results'
const FIRSTS_KEY = 'tam:game:firsts'
const SETTINGS_KEY = 'tam:game:settings'
const ATTEMPTS_KEY = 'tam:game:attempts'

function read<T>(key: string, fallback: T): T {
  try { return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') } } catch { return fallback }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode */ }
}

interface Settings { textOnly: boolean; low: boolean }

interface GameState {
  phase: Phase
  scenarioId: string | null
  results: Record<string, Result>
  firsts: Record<string, Outcome>
  attempts: ScenarioAttempt[]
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
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
}

export const useGame = create<GameState>((set, get) => ({
  phase: 'menu',
  scenarioId: null,
  results: read<Record<string, Result>>(RESULTS_KEY, {}),
  firsts: read<Record<string, Outcome>>(FIRSTS_KEY, {}),
  attempts: (() => { try { const value = JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || '[]'); return Array.isArray(value) ? value : [] } catch { return [] } })(),
  hintShown: false,
  settings: read<Settings>(SETTINGS_KEY, { textOnly: false, low: false }),

  start: (id) => set({ scenarioId: id, phase: 'arrive', hintShown: false }),
  open: () => set({ phase: 'message' }),
  choose: (choiceId) => {
    const s = scenarios.find((x) => x.id === get().scenarioId)
    const c = flatChoices(s?.choices ?? []).find((x) => x.id === choiceId)
    if (!s || !c) return
    const result = { choiceId, outcome: c.outcome, loss: c.outcome === 'risky' ? c.loss ?? 0 : 0 }
    const results = { ...get().results, [s.id]: result }
    const attempts = [...get().attempts, { scenarioId: s.id, ...result, attemptedAt: new Date().toISOString() }]
    write(RESULTS_KEY, results)
    write(ATTEMPTS_KEY, attempts)
    // Preserve the first-ever outcome; retries must not rewrite it.
    const firsts = get().firsts[s.id] ? get().firsts : { ...get().firsts, [s.id]: c.outcome }
    write(FIRSTS_KEY, firsts)
    set({ results, firsts, attempts, phase: 'result' })
  },
  retry: () => {
    const id = get().scenarioId
    if (!id) return
    // Keep the previous result visible in progress while starting a fresh attempt.
    set({ phase: 'arrive', hintShown: false })
  },
  next: () => {
    const { results, scenarioId } = get()
    const i = scenarios.findIndex((s) => s.id === scenarioId)
    const after = [...scenarios.slice(i + 1), ...scenarios.slice(0, i)].find((s) => !results[s.id])
    if (after) set({ scenarioId: after.id, phase: 'arrive', hintShown: false })
    else set({ phase: 'summary' })
  },
  toMenu: () => set({ phase: 'menu', scenarioId: null }),
  resetAll: () => { write(RESULTS_KEY, {}); write(FIRSTS_KEY, {}); write(ATTEMPTS_KEY, []); set({ results: {}, firsts: {}, attempts: [], phase: 'menu', scenarioId: null }) },
  showHint: () => set({ hintShown: true }),
  setSetting: (k, v) => {
    const settings = { ...get().settings, [k]: v }
    write(SETTINGS_KEY, settings)
    set({ settings })
  },
}))

export const totalLoss = (results: Record<string, Result>) =>
  Object.values(results).reduce((n, r) => n + r.loss, 0)
export const savingsOf = (results: Record<string, Result>) => START_SAVINGS - totalLoss(results)
