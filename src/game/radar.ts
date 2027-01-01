/**
 * On the radar: the scams police flagged in 2026 that The Pause Room now practises.
 * One line each, always pointing at the scenario that trains it. Nothing here is
 * live data — it is a dated reading of the SPF Mid-Year Scam & Cybercrime Brief
 * (26 Aug 2026) and ScamShield advisories, and belongs to the season it was written in.
 */
export interface RadarItem {
  label: string
  blurb: string
  scenarioId: string
}

export const RADAR_SEASON = 'Singapore police mid-2026 brief, plus late-2026 advisories'

export const RADAR: RadarItem[] = [
  { label: 'Pre-orders that never ship', blurb: 'Deposits for cards & collectables, paid outside the app', scenarioId: 'pokemon-preorder' },
  { label: '“Investment learning” groups', blurb: 'Borrowed famous names, a mentor, and clapping strangers', scenarioId: 'investment-mentor' },
  { label: 'Task & like jobs', blurb: 'Small real payouts first, then deposits to “unlock”', scenarioId: 'task-commission' },
  { label: 'Friends who aren’t friends', blurb: 'Hijacked WhatsApp accounts asking for emergency loans', scenarioId: 'whatsapp-friend' },
  { label: 'The approve, approve, approve', blurb: 'Real bank prompts, coached by a caller who “helps”', scenarioId: 'approval-flood' },
  { label: 'Cash at the doorstep', blurb: 'Fake officers collecting notes & gold for “investigations”', scenarioId: 'cash-collection' },
]
