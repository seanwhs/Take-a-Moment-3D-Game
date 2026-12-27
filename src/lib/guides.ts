import { findItem, itemPath } from '@/lib/library'

/** Library address of a guide, or undefined if it has been removed or renamed. */
export function guidePath(slug: string) {
  const item = findItem('document', slug)
  return item && itemPath(item)
}

export const SCENARIO_GUIDES: Record<string, string> = {
  parcel: 'before-you-reply-to-that-text',
  'bank-alert': 'before-you-reply-to-that-text',
  relative: 'when-the-voice-sounds-real',
  'government-call': 'is-it-really-them',
  'qr-code': 'check-before-you-click',
  'boss-favour': 'is-it-really-them',
  'anxious-buyer': 'check-before-you-click',
  'genuine-telco': 'before-you-reply-to-that-text',
  'email-account': 'check-before-you-click',
  'job-offer': 'before-you-reply-to-that-text',
  investment: 'why-scams-work-on-clever-people',
  'recovery-call': 'if-you-think-you-have-been-scammed',
  'clinic-reminder': 'before-you-reply-to-that-text',
  'bank-notice': 'check-before-you-click',
  'family-lunch': 'our-family-scam-plan',
  'two-step': 'you-are-allowed-to-hang-up',
}
