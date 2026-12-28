export type Device = 'phone' | 'landline' | 'laptop'
export type Outcome = 'safe' | 'ok' | 'risky'

export interface Choice {
  id: string
  label: string
  outcome: Outcome
  loss?: number
  feedback: string
  /** A follow-up turn: choosing this continues the conversation. */
  then?: { message: string; choices: Choice[] }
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

export const flatChoices = (list: Choice[]): Choice[] => list.flatMap((c) => [c, ...(c.then ? flatChoices(c.then.choices) : [])])

export const STAGES = ['Hook', 'Pressure', 'Doorway', 'Harvest', 'Cash out'] as const
export const START_SAVINGS = 10000
