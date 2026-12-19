import type { Scenario } from './types'

// Every JSON file in /content/scenarios becomes a scenario. Add a file, get a scenario.
const modules = import.meta.glob('/content/scenarios/*.json', { eager: true, import: 'default' }) as Record<string, Scenario>

export const scenarios: Scenario[] = Object.values(modules).sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
export const scenarioById = (id: string | null) => scenarios.find((s) => s.id === id)
