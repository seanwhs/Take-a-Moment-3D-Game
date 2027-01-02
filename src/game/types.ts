export type Device = 'phone' | 'landline' | 'laptop'
export type Outcome = 'safe' | 'ok' | 'risky'

export interface Choice {
  id: string
  label: string
  outcome: Outcome
  loss?: number
  feedback: string
  /** A follow-up turn: choosing this continues the conversation. */
  then?: { message: string; choices: Choice[]; stage?: number }
}

export type AnatomyRole = 'mask' | 'hook' | 'pressure' | 'ask' | 'clue' | 'out'

export interface MessagePart {
  t: string
  r: AnatomyRole
  note: string
}

export interface Scenario {
  id: string
  order: number
  title: string
  device: Device
  channel: string
  from: string
  time: string
  message: string
  genuine: boolean
  /** How far the scam gets if the player fails: 1 Hook … 5 Cash out. */
  reach: number
  hint: string
  flags: string[]
  /** Optional dissection for the Anatomy Lab: ordered fragments of the message,
      each tagged with the move it performs (mask/hook/pressure/ask/clue/out) and a note. */
  parts?: MessagePart[]
  choices: Choice[]
  analysis: string
  safeAction: string
  chapter?: string
}

export interface Result {
  choiceId: string
  outcome: Outcome
  loss: number
}

/** An immutable record of one completed play-through. */
export interface ScenarioAttempt extends Result {
  scenarioId: string
  attemptedAt: string
  /** True when the player used the hint before choosing. */
  hintUsed?: boolean
}

/** A follow-up turn, with its place in the chain (for the room's live stage lights). */
export interface Turn {
  message: string
  choices: Choice[]
  stage?: number
}

export const flatChoices = (list: Choice[]): Choice[] => list.flatMap((c) => [c, ...(c.then ? flatChoices(c.then.choices) : [])])

export const STAGES = ['Hook', 'Pressure', 'Doorway', 'Harvest', 'Cash out'] as const
export const START_SAVINGS = 10000

/** One judgement in the rapid round: the player labels a message before seeing the truth. */
export type RoundGuess = 'scam' | 'safe'
export interface RoundCardResult {
  scenarioId: string
  guess: RoundGuess
  /** True when the guess matched the scenario's genuine flag. */
  correct: boolean
}

/** One finished rapid round, kept locally, best score shown on the menu. */
export interface RoundRecord {
  playedAt: string
  dayKey: string
  total: number
  correct: number
  /** Longest run of correct calls within this round. */
  bestStreak: number
  /** Scenario ids called wrongly — re-queued next round and shown for review. */
  wrong: string[]
}

/** Pause Room medals, computed from play — never purchased, never uploaded. */
export type Medal = 'bronze' | 'silver' | 'gold' | null
