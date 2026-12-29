/**
 * Today's pause — one gentle daily habit for The Pause Room.
 * The scenario for a day is chosen from the date itself (same room for everyone
 * on the same calendar day), and each completed day is remembered locally.
 * Nothing is uploaded; clearing the browser removes the record.
 */
import type { Scenario } from './types'

const DAILY_KEY = 'tam:game:daily'

/** Local calendar key, e.g. “2026-12-29”. */
export const dayKey = (d = new Date()) => {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Stable small hash of the day, so today's scenario never moves at midnight mid-play. */
function seedOf(key: string): number {
  let h = 2166136261
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

export function pickDaily(scenarios: Scenario[], key = dayKey()): Scenario | undefined {
  if (scenarios.length === 0) return undefined
  return scenarios[seedOf(key) % scenarios.length]
}

export function readDailyLog(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(DAILY_KEY) || '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function writeDailyLog(days: string[]) {
  try { localStorage.setItem(DAILY_KEY, JSON.stringify([...new Set(days)].sort())) } catch { /* private mode */ }
}

/** Consecutive days ending today (or yesterday, so an in-progress streak still shows). */
export const dailyStreak = (log: string[]): number => {
  const have = new Set(log)
  const day = (back: number) => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - back)
    return dayKey(d)
  }
  let start = 0
  if (have.has(day(0))) start = 0
  else if (have.has(day(1))) start = 1
  else return 0
  let n = 0
  while (have.has(day(start + n))) n++
  return n
}
