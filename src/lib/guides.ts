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
  singpass: 'check-before-you-click',
  'utility-shutdown': 'you-are-allowed-to-hang-up',
  refund: 'is-it-really-them',
  'refund-overpay': 'is-it-really-them',
  'flat-reservation': 'check-before-you-click',
  'romance-turn': 'why-scams-work-on-clever-people',
  'prize-fee': 'why-scams-work-on-clever-people',
  'genuine-bank-push': 'before-you-reply-to-that-text',
  'deepfake-video': 'when-the-voice-sounds-real',
  'voice-note': 'when-the-voice-sounds-real',
  'popup-lockdown': 'check-before-you-click',
  'gift-cards': 'is-it-really-them',
  'crypto-kiosk': 'why-scams-work-on-clever-people',
  'fake-helpline': 'is-it-really-them',
  'sim-swap-code': 'you-are-allowed-to-hang-up',
  'toll-summons': 'before-you-reply-to-that-text',
  'sunday-dinner': 'our-family-scam-plan',
}
