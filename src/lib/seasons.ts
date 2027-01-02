/**
 * The scam year: how the season turns the dial in Singapore.
 * A rough climate, not a forecast — built from the rhythm the advisories
 * themselves reveal: payout seasons invite payout fakes; gifting months
 * invite gift fakes; sad news (closures, festivals of memory) is borrowed
 * by whoever is reading the calendar too. Each month links to the room that
 * practises its weather.
 */
export interface Season {
  month: number // 1-12
  label: string // short name for the tile
  theme: string
  why: string
  rooms: string[] // scenario ids
}

export const SEASONS: Season[] = [
  { month: 1, label: 'Jan', theme: 'New-year payouts & tax weather', why: 'Voucher and top-up notices peak with the new-year disbursements — and every real one is copied by a fake asking you to “claim”.', rooms: ['voucher-link', 'cpf-true-topup', 'tax-bill'] },
  { month: 2, label: 'Feb', theme: 'Gifting, gatherings, collections', why: 'Lunar season: angbao generosity, temple and charity forwards, and wedding-shaped asks travel warm family groups the fastest.', rooms: ['charity-appeal', 'cny-hair-hee', 'wedding-invite', 'family-protocol'] },
  { month: 3, label: 'Mar', theme: 'New school term', why: 'Fees, refunds and tuition-centre news move with the term — closures (real or invented) get a refund form with them.', rooms: ['closure-refund', 'sunday-dinner', 'tax-refund'] },
  { month: 4, label: 'Apr', theme: 'Jobs & “easy work” season', why: 'Mid-year hiring chatter wakes the task-and-like jobs and the Singpass-onboarding offers; students and aunties alike get the invites.', rooms: ['task-commission', 'singpass-job', 'job-offer', 'official-app'] },
  { month: 5, label: 'May', theme: 'Long weekends, bookings & parcels', why: 'Travel and sale seasons mean parcel texts, “redelivery” links and prepaid bookings on apps — delivery phishing tracks the calendar.', rooms: ['parcel', 'imessage-token', 'flat-reservation'] },
  { month: 6, label: 'Jun', theme: 'Mid-year money & bonus weather', why: 'Bonus and loan talk raises the “pre-approved” loan texts and the investment-group ads that promise more of it.', rooms: ['loan-sms', 'investment-mentor', 'seminar-lunch'] },
  { month: 7, label: 'Jul', theme: 'Great sales, marketplace fever', why: 'Sale season lifts both sides of commerce: pre-orders that never ship, and “buyers” phishing the sellers of used things.', rooms: ['pokemon-preorder', 'fake-buyer', 'anxious-buyer'] },
  { month: 8, label: 'Aug', theme: 'National days & fake patriotism', why: 'Civic-payout commemorations and flag-day charity waves arrive; pride makes a good forward and a bad firewall.', rooms: ['gov-sms-true', 'charity-appeal', 'nric-true'] },
  { month: 9, label: 'Sep', theme: 'Mid-Autumn: gift cards & longing', why: 'Mooncake-and-gift-card season; families split across borders make the missing-grandchild voices land hardest.', rooms: ['gift-cards', 'voice-note', 'deepfake-video'] },
  { month: 10, label: 'Oct', theme: 'Pre-11.11 advertising storm', why: 'Ad spend climbs: borrowed celebrity faces, “learning groups”, investment platforms sold in videos — the feed gets thick with pitches.', rooms: ['star-endorsement', 'investment-mentor', 'crypto-kiosk'] },
  { month: 11, label: 'Nov', theme: '11.11 — deposits everywhere', why: 'Peak pre-order: limited stock, today-only prices, and sellers “verifying payment” with the buyer’s own link.', rooms: ['pokemon-preorder', 'renovation-deposit', 'refund-overpay'] },
  { month: 12, label: 'Dec', theme: 'Year-end: refunds, top-ups, reunions', why: 'Closure lists, top-up notices and calls home all move at once; year-end fraud climbs as surely as the bonuses.', rooms: ['tax-refund', 'cpf-true-topup', 'sunday-dinner'] },
]

export const seasonOf = (m = new Date().getMonth() + 1) => SEASONS.find((s) => s.month === m)!
