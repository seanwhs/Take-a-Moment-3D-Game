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
  { id: 'task-reward', label: '“Easy pay” tasks, commissions or a job that needs a deposit', re: /\btask\b|commission|like (and|\+)? (follow|share|rate)|product.*(rating|boost)|\bboost(ing)?\b(daily|tasks|orders)?|slots? (left|running)|dolphin|deposit.*(unlock|release|activate)|vip|upgrade.*(level|tier|plan)|part[- ]?time.*phone only/i, glossary: 'job-scam' },
  { id: 'preorder', label: 'Pre-orders, deposits or “reserving” collectible goods', re: /pre-?order|deposit.*(card|box|figure|stickers|merch|set)|reserve.*(today|now|yours)|batch.*(arrive|ship|dispatch)|limited (batch|stock)|collector/i, glossary: 'fake-listing' },
  { id: 'approval', label: 'Approval, login or “is this you?” prompts you did not start', re: /\bapprove\b|\bdecline\b|login (attempt|alert|request)|sign[- ]?in alert|is this you\?|new device|verify (this )?(login|attempt)|tap.*to (confirm|approve)/i, glossary: 'token-approval' },
  { id: 'family-ask', label: 'Family-in-trouble wording (possibly a copied voice or account)', re: /it'?s (me|your)|grandma|grandpa|don'?t tell (mum|mom|dad|your)|can you hear me|accident|i'?m (in trouble|detained|arrested)|lawyer.*paid|hospital.*fee/i, glossary: 'impersonation' },
  { id: 'cash-hand', label: 'Cash, gold or parcels handed to a visitor', re: /hand (over|in) (the )?(cash|money|gold|valuables)|collect(ion)? (of )?(cash|your|the gold)|courier.*(pickup|collect)|officer.*(visit|come)|forensic|seale?d? (account|cash|gold)|door ?step/i, glossary: 'doorstep' },
  { id: 'charity', label: 'Donation or relief appeal from a chat forward', re: /donat|charit|relief fund|gofundme|crowd(-|)?fund|surgery (is )?(tomorrow|today|urgent)|medical.*fund|forward this|share.*if you care/i, glossary: 'charity-scam' },
  { id: 'loan-bait', label: 'Credit “approved” before you applied', re: /(pre[- ]?)?approv\w*.*(loan|credit|limit)|loan.*(no credit check|instant|same day|\d(\.\d)?\s?%|approval)|cash ?loan|quick cash|release.*(fee|charge).*loan/i, glossary: 'loan-trap' },
  { id: 'app-lure', label: 'An app you must install to “view” or “claim” something', re: /download.*(app|viewer|update)|install.*(app|apk)|(cctv|camera|meter).*(fault|refund|view)|watch.*live.*(footage|camera)|town ?cam|safe ?view/i, glossary: 'malware-app' },
  { id: 'tax-refund-mail', label: 'Tax refund or payout waiting on a form', re: /(tax|iras|revenue).*(refund|payout|credit)|refund.*(portal|claim|by (monday|friday|today))|overpaid.*(claim|verify)/i, glossary: 'refund-scam' },
  { id: 'renovation-pressure', label: 'Renovation quotes paid before paper', re: /kitchen|bathroom|waterproof|til(er|ing).*(price|quote)|contractor|renovation.*(deposit|quote|price)|50\s?%.? ?(deposit|down ?payment)|start.*(monday|tomorrow).*deposit/i, glossary: 'renovation' },
  { id: 'seed-bait', label: 'Recovery phrases, “migrations” and key-handing', re: /(12|twelve)[ -]?words?|recovery (phrase|words)|seed ?phrase|wallet.*(migrat|upgrade|verify)|re-?verif(y|ication).*(wallet|holdings)/i, glossary: 'seed-phrase' },
  { id: 'payout-bait', label: 'Government vouchers, rebates or payouts asking for a click', re: /(CDC|sg60|vat|gst|transport|utility).?(voucher|rebate|payout|credit)|voucher.*(redeem|expir|lapse|claim)|payout.*(verify|claim)|redeem.*(log.?in|verify)/i, glossary: 'gov-takeover' },
  { id: 'seller-verify', label: 'A buyer asking the seller to “verify” a payment', re: /(buyer|pays?|paid).*(verify|verification|confirm.*(link|page))|verification (link|code|page)|payment (is )?pending.*(overseas|bank)|complete.*to receive/i, glossary: 'fake-buyer' },
  { id: 'debt-fee', label: 'Debt help that costs money first', re: /(bankrupt(cy)?|court (file|date)|debt (bureau|relief|scheme)).*(fee|retainer|charge|pay)|retainer.*(file|scheme)|protect(ion) (scheme|file).*\$?\d/i, glossary: 'debt-relief' },
  { id: 'endorsement-bait', label: 'Celebrity or “webinar” investment theatre', re: /webinar|free ?.?(talk|session|master ?class)|(at|aged) \d\d I (learned|found)|the (routine|system|method) (banks|brokers) (hate|don'?t want)|\d+ ?(people|seats) (left|only)/i, glossary: 'investment' },
  { id: 'compliance-ask', label: 'A law change used as a reason to re-send NRIC or “comply” now', re: /(new|revised|updated).?(law|rules|act|policy).*(NRIC|verify|register)|re-?(register|verify|confirm).*(NRIC|identity|compliance)|gazett.*compliance|surcharge.*(unless|by)/i, glossary: 'rule-costume' },
  { id: 'doorstep-service', label: 'An annual “service” that never appeared in your calendar', re: /(aircon|air ?con|water heater|pest|termite|pipe|meter|valve).*(service|wash|inspect|audit)|(routine|annual|mandatory).*(service|check|cleaning)|technician.*(today|downstairs|coming)|group (price|discount)/i, glossary: 'doorstep' },
  { id: 'pay-screenshot', label: 'A payment “proved” by someone else’s screen', re: /payment (success|received|approved)|paid.*(look|see|check)|screenshot.*(paid|transfer)|bank-in slip|slip.*confirm|already (paid|transferred).*your/i, glossary: 'fake-listing' },
  { id: 'draw-prize', label: 'Draw/lottery “your number matched” claims', re: /4d|toto|draw.*(matched|winner|result)|lucky (number|draw)|prize.*release|matched.*today/i, glossary: 'advance-fee' },
  { id: 'mule-bait', label: 'Money passing through your account for a cut', re: /(receive|deposit).*(forward|transfer).*(account)|hold (the |your )?(money|funds)|settlement agent|payment (agent|assistant)|keep (a |your )?(cut|commission)|payout.*(hour|day) bonus/i, glossary: 'mule' },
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
