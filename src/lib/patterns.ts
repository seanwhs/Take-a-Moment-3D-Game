/**
 * The warning phrases the message reviewer looks for.
 * Purely local keyword patterns — transparent, checkable, no upload, no "AI".
 * Each test links to a Scam Dictionary entry so readers can learn the name.
 */
export interface PatternTest { id: string; label: string; re: RegExp; glossary?: string }

export const PATTERN_TESTS: PatternTest[] = [
  { id: 'urgency', label: 'Urgency or deadline', re: /\burgent(ly)?\b|immediately|within\s+\d+\s+(hours?|days?|minutes?)|today\s+only|act\s+now|limited\s+time|expires?\s+(in|today|soon)|before\s+it\s+(closes|stops)/i, glossary: 'urgency' },
  { id: 'money', label: 'Money or payment request', re: /\btransfer(red|ring)?\b|\bpay(ment|ing)?\b|\bdeposit\b|\bfee\b|\brefund(ed)?\b|bank account|\bwire\b|\bsending\b.*\bto\b|paynow|\bgift ?cards?\b|\bvouchers?\b/i, glossary: 'advance-fee' },
  { id: 'codes', label: 'Codes or credentials', re: /\botp\b|one[-\s]?time|pass ?word|\bpin\b|passcode|verification code|\bcode\b.*\b(read|share|tell|send)\b|\blogin\b.*details/i, glossary: 'otp' },
  { id: 'links', label: 'Links, numbers or attachments you didn’t ask for', re: /https?:\/\/|www\.|click (here|this)|tap here|attached|call this number|forward to|new bank|updated (bank|account) details|download.*app/i, glossary: 'phishing' },
  { id: 'threats', label: 'Threats, fear or secrecy', re: /arrest|fine|penalt|legal action|police|court|custody|suspend|blocked|locked|seized|warrant|summons|compound|road tax|do ?n[o’']?t tell|keep.*secret|don['’]t tell|safety account|safe account/i, glossary: 'secrecy' },
  { id: 'authority', label: 'Someone borrowing authority', re: /\bofficer\b|\binspector\b|fraud (team|cell|department)|tax (board|office|authorit)|customs|immigration|land transport|\btelco\b|mobile provider|agency.*instruct/i, glossary: 'authority' },
  { id: 'too-good', label: 'Too good to be true', re: /\bwon\b|winner|lottery|sweepstakes|guaranteed (returns?|profit)|free (money|gift|prize)|dob(in|e)?\b.*returns?|double your/i, glossary: 'advance-fee' },
  { id: 'emotion', label: 'Heart-tugging setup (love, worry, favour)', re: /\bmy love\b|\bmiss (you|u)\b|hurry.*(help|please)|grandchild|accident|hospital|\bdad,? (it['’]s|its)\b|emergency/i, glossary: 'romance' },
  { id: 'remote', label: 'Screen-share, “support” or software you are told to add', re: /remote (access|desktop|support|view)|screen[-\s]?shar(e|ing)|anydesk|teamviewer|quick assist|ultraviewer|rustdesk|install (the |a |this )?(app|viewer|software|extension)|download (the |this )?(app|software|viewer)/i, glossary: 'remote-access' },
  { id: 'odd-payment', label: 'Unusual payment route (gift cards, kiosk, cash out of the system)', re: /gift ?cards?|Scratch.*back|prepaid ?card|crypto (atm|kiosk|machine)|cash ?to ?send|western union|money ?gram|agent('s)? account/i, glossary: 'gift-card' },
]

/** Which warning patterns appear in the text? (Patterns carry no /g flag, so test() is stateless.) */
export function findPatterns(text: string): PatternTest[] {
  return PATTERN_TESTS.filter((t) => t.re.test(text))
}

export interface Segment { text: string; label?: string; glossary?: string }

/** Split the text into plain and flagged segments, longest match first, no overlap. */
export function segmentMessage(text: string): Segment[] {
  interface Hit { start: number; end: number; t: PatternTest }
  const hits: Hit[] = []
  for (const t of PATTERN_TESTS) {
    const re = new RegExp(t.re.source, 'gi')
    let m: RegExpExecArray | null
    while ((m = re.exec(text))) {
      const start = m.index, end = m.index + m[0].length
      if (end > start) hits.push({ start, end, t })
      if (m[0] === '') re.lastIndex++
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end)
  const out: Segment[] = []
  let cursor = 0
  let lastEnd = 0
  for (const h of hits) {
    if (h.start < lastEnd) continue
    if (h.start > cursor) out.push({ text: text.slice(cursor, h.start) })
    out.push({ text: text.slice(h.start, h.end), label: h.t.label, glossary: h.t.glossary })
    cursor = h.end
    lastEnd = h.end
  }
  if (cursor < text.length) out.push({ text: text.slice(cursor) })
  return out
}
