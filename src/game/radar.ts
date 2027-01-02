/**
 * On the radar: the scams police flagged in 2026 that The Pause Room now practises.
 * One line each, always pointing at the scenario that trains it. Nothing here is
 * live data — it is a dated reading of the SPF Mid-Year Scam & Cybercrime Brief
 * (26 Aug 2026), the police/IRAS advisories of January and November 2026, and
 * ScamShield alerts, and belongs to the season it was written in.
 */
export interface RadarItem {
  label: string
  blurb: string
  scenarioId: string
}

export const RADAR_SEASON = 'Singapore police mid-2026 brief, and the late-2026 / Jan-2027 advisories (PDPC, IRAS, ICA)'

export const RADAR: RadarItem[] = [
  { label: 'Pre-orders that never ship', blurb: 'Deposits for cards & collectables, paid outside the app', scenarioId: 'pokemon-preorder' },
  { label: '“Investment learning” groups', blurb: 'Borrowed famous names, a mentor, and clapping strangers', scenarioId: 'investment-mentor' },
  { label: 'Task & like jobs', blurb: 'Small real payouts first, then deposits to “unlock”', scenarioId: 'task-commission' },
  { label: 'Friends who aren’t friends', blurb: 'Hijacked WhatsApp accounts asking for emergency loans', scenarioId: 'whatsapp-friend' },
  { label: 'The approve, approve, approve', blurb: 'Real bank prompts, coached by a caller who “helps”', scenarioId: 'approval-flood' },
  { label: 'Cash at the doorstep', blurb: 'Fake officers collecting notes & gold for “investigations”', scenarioId: 'cash-collection' },
  { label: 'The malicious “camera” app', blurb: 'Faulty-CCTV texts whose real payload is the download', scenarioId: 'camera-lure' },
  { label: 'Borrowed famous faces', blurb: 'AI presenter ads for platforms the presenter never met', scenarioId: 'star-endorsement' },
  { label: 'Refund emails pasted onto real life', blurb: 'Tax payouts, order refunds — the form is the theft', scenarioId: 'tax-refund' },
  { label: 'Voucher & payout blasts', blurb: '“CDC expiring Sunday” — the address is the whole test', scenarioId: 'voucher-link' },
  { label: 'Sellers, not just buyers', blurb: 'The “buyer” sends you a verification link', scenarioId: 'fake-buyer' },
  { label: 'The fee to stop the courts', blurb: 'Fake debt bureaus charging retainer to prevent bankruptcy', scenarioId: 'debt-rescue' },
  { label: 'The face-scan “verification”', blurb: 'Blink-and-turn video calls harvesting your NRIC selfie', scenarioId: 'id-selfie' },
  { label: 'Detained-relative panic calls', blurb: 'Cloned voices, “checkpoint” files, two-hour deposits', scenarioId: 'ica-detained' },
  { label: '“Release your CPF early”', blurb: 'Renunciation filings sold as unlocking retirement savings', scenarioId: 'cpf-renounce' },
  { label: 'Ride-app “fare adjustments”', blurb: 'Driver-first texts with payment links, late-2026 wave', scenarioId: 'ride-driver' },
  { label: 'NRIC “re-registration”', blurb: 'The new anti-collecting law, worn as a must-submit-now notice', scenarioId: 'nric-compliance' },
  { label: 'Revised tax-bill emails', blurb: 'Attachments and surcharge countdowns, IRAS-warned Dec 2026', scenarioId: 'tax-bill' },
  { label: 'Doorstep “annual service”', blurb: 'The aircon man who is already downstairs', scenarioId: 'aircon-promo' },
  { label: 'The fake payment screenshot', blurb: '“Paid” on their phone; missing from yours — hawkers’ 2026 plague', scenarioId: 'hawker-paid' },
  { label: '“Your number matched the draw”', blurb: '4D-prize advance-fee texts around draw weekends', scenarioId: 'lucky-number' },
  { label: 'Closure “refund” portals', blurb: 'Dead centres, live forms: attachment refunds, term-season wave', scenarioId: 'closure-refund' },
]
