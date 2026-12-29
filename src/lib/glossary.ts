/**
 * The Scam Dictionary — plain-English names for the tricks on this site,
 * written for readers, not for security blogs. Linked from the message
 * checker, the fridge guides and The Pause Room.
 */
export interface GlossaryEntry {
  id: string
  term: string
  aka: string[]
  plain: string
  tells: string[]
  doNow: string
  /** scenario ids in The Pause Room that practise this trick */
  try?: string[]
  /** document slug in the library with the full one-page guide */
  read?: string
}

export const glossary: GlossaryEntry[] = [
  { id: 'phishing', term: 'Phishing', aka: ['fake message', 'bank text'],
    plain: 'A message that copies a real organisation — your bank, a courier, a government app — to make you click a link or hand over a detail. It is not aimed at one person; thousands get the same message, hoping one replies.',
    tells: ['A link you did not ask for', 'Names that almost match', 'Worry dressed up as a “notice”'],
    doNow: 'Do not click. Open the real app or type the official website yourself, and check there.',
    try: ['bank-alert', 'singpass', 'parcel', 'toll-summons'], read: 'check-before-you-click' },
  { id: 'smishing', term: 'Smishing', aka: ['SMS scam', 'text scam'],
    plain: 'Phishing delivered by text message. Screens look friendly and short, which is exactly why a link in a text gets tapped without thinking.',
    tells: ['Comes from a mobile number, not the organisation', 'Asks you to “update”, “verify” or “pay” today'],
    doNow: 'If you think the matter could be real, check in the organisation’s own app — never through the text.',
    try: ['parcel', 'utility-shutdown'], read: 'before-you-reply-to-that-text' },
  { id: 'vishing', term: 'Vishing', aka: ['voice phishing', 'automated call'],
    plain: 'A phone call (or robocall) that pretends to be a bank, utility or government office. Automated voices say “press 1”; live callers sound calm and official because they are reading from a script.',
    tells: ['You did not call them', 'A threat with a deadline', 'They keep you on the line “to help”'],
    doNow: 'Hang up. Call back on a number you already have — from your bill, card or official site.',
    try: ['utility-shutdown', 'government-call', 'recovery-call', 'fake-helpline', 'sim-swap-code'], read: 'you-are-allowed-to-hang-up' },
  { id: 'spoofing', term: 'Spoofing', aka: ['fake caller ID'],
    plain: 'Making a call or message appear to come from a trusted number — even your own bank’s real hotline.caller ID can be typed in like text on a page, so it proves nothing.',
    tells: ['Number matches one you recognise', 'But the call came out of nowhere', 'It asks you to do something'],
    doNow: 'End the call and ring the number on the back of your card yourself.',
    try: ['bank-alert', 'relative', 'sim-swap-code'], read: 'is-it-really-them' },
  { id: 'otp', term: 'One-time passcode (OTP)', aka: ['verification code', 'one-time code', 'passcode'],
    plain: 'The 4–8 digit number your bank or phone company sends to prove a request came to YOUR device. Its entire job is to open a door. A genuine company will never ask you to read it out to anyone.',
    tells: ['Someone asks for the code “to stop a scam” or “to secure your account”', 'It arrives just after a call or chat you did not start'],
    doNow: 'Never share it. Whoever asked for it has your door key. If you already did, call your bank immediately.',
    try: ['two-step', 'deepfake-video', 'bank-alert', 'sim-swap-code', 'fake-helpline'], read: 'check-before-you-click' },
  { id: 'impersonation', term: 'Impersonation', aka: ['the person you know', 'cloned account'],
    plain: 'The scam wears a familiar face: your director, a grandchild, a bank officer, sometimes all three at once. Accounts get cloned, numbers get invented, and now voices and video can be copied too.',
    tells: ['Wrong channel (a “family member” on a new number)', 'A feeling of closeness or duty used as pressure', '“Don’t tell anyone”'],
    doNow: 'Verify outside the channel it arrived on: call the saved number, or knock on a real door.',
    try: ['boss-favour', 'relative', 'deepfake-video', 'voice-note', 'gift-cards'], read: 'is-it-really-them' },
  { id: 'authority', term: 'Authority play', aka: ['the officer', 'the inspector'],
    plain: 'Someone borrows the weight of police, courts, tax offices or hospitals to make you obey: uniform photos, badge numbers, “legal action”. Real officers expect you to verify through official lines; fake ones panic when you do.',
    tells: ['Badge, uniform, threatening accents', 'Cannot be called back on the office line', 'Your case is “secret”'],
    doNow: 'Hang up and call the agency’s published number — you find it, they do not give it to you.',
    try: ['government-call', 'two-step', 'toll-summons', 'popup-lockdown'], read: 'is-it-really-them' },
  { id: 'urgency', term: 'Manufactured urgency', aka: ['the ticking clock'],
    plain: 'Almost every scam runs on a deadline: two hours, tonight, before your account closes in 24 hours. The clock does not exist. It is there so you act before you think — or ask.',
    tells: ['“Immediately”, “today only”, “within X hours”', 'Any time you feel a push in your chest'],
    doNow: 'Deliberately slow down. If it is real, it can wait an hour while you ask someone.',
    try: ['utility-shutdown', 'job-offer', 'prize-fee', 'gift-cards', 'toll-summons'], read: 'why-scams-work-on-clever-people' },
  { id: 'advance-fee', term: 'Advance-fee trick', aka: ['pay to get paid'],
    plain: 'A big promise — prize, refund, loan, salary — that needs one small payment first. Once you pay, the promise grows and the fees keep coming. The “small fee” is the actual scam.',
    tells: ['You won or receive something you did not apply for', 'A “small” processing fee, tax or charge', 'Fees that keep changing names'],
    doNow: 'No legitimate prize or refund asks the winner to pay. Stop, report, block.',
    try: ['prize-fee', 'crypto-kiosk'], read: 'why-scams-work-on-clever-people' },
  { id: 'safe-account', term: 'The “safe account” lie', aka: ['move your money', 'safety account'],
    plain: 'A caller insists your money is at risk and must be moved to a “safe account”, held back for an investigation, or secured through a friendly-looking transfer. There is no safe account. Only theirs.',
    tells: ['Move money to protect it', 'Secrecy from family and even the real bank', '“We’ll need your OTP to move it”'],
    doNow: 'End the conversation. Your bank never asks you to move funds to escape danger.',
    try: ['two-step', 'government-call', 'fake-helpline'], read: 'if-you-think-you-have-been-scammed' },
  { id: 'romance', term: 'Romance scam', aka: ['the match', 'fast love'],
    plain: 'Weeks of affection built in chat, often with a stolen photo and a job overseas. When the feeling is deepest, the ask arrives: a fee, a ticket, a medical bill. Each payment is followed by a bigger story.',
    tells: ['Never meets face to face', 'Moves the chat off the dating site fast', 'Money emergencies within weeks of love'],
    doNow: 'Send nothing. Tell one person you trust, then report the profile. Kindness is not what is being tested.',
    try: ['romance-turn'], read: 'why-scams-work-on-clever-people' },
  { id: 'investment', term: 'Guaranteed-return scam', aka: ['the trading group', 'pig butchering'],
    plain: 'A friendly group (often grown from a dating match or random chat) shows profit screenshots and small “wins”. Withdrawals then need “taxes” and “upgrades”. The platform is a slideshow pretending to be an exchange.',
    tells: ['Guaranteed returns', 'Profits you can see but not quite withdraw', 'Members who all praise the mentor'],
    doNow: 'Stop adding money. Screenshot everything, report it, and check the firm on the regulator’s official list.',
    try: ['investment', 'crypto-kiosk'], read: 'why-scams-work-on-clever-people' },
  { id: 'invoice-swap', term: 'Payment-detail swap', aka: ['invoice fraud', 'new bank account'],
    plain: 'A familiar supplier or relative emails with “updated bank details” for the next payment. The new account belongs to a mule, not your supplier.',
    tells: ['Bank details change suddenly', 'Same logo, different sending address', 'A deadline to pay “today”'],
    doNow: 'Never update from the email. Call your supplier on the number you already saved, and confirm.',
    try: ['refund-overpay', 'boss-favour'], read: 'is-it-really-them' },
  { id: 'refund-scam', term: 'Fake refund call', aka: ['recovery caller', 'over-refund'],
    plain: 'Two directions, one trick: someone says a refund is coming but needs a small fee first, or says you were over-paid and must send some back. Both invent money that does not exist.',
    tells: ['Refund you did not request', 'Asks to fix something through a link or transfer', 'Call comes days after a real purchase'],
    doNow: 'Open the shop or bank app yourself and look. Real corrections happen inside the app, not in a chat.',
    try: ['recovery-call', 'refund-overpay'], read: 'if-you-think-you-have-been-scammed' },
  { id: 'quishing', term: 'QR-code scam', aka: ['quishing', 'sticker over code'],
    plain: 'A printed or screenshotted QR code that points to a fake payment page — sometimes stuck right over a real code in a carpark or shop. Scanning hides the address until it is too late.',
    tells: ['Sticker over an official code', 'Payment page inside a chat app', 'Nothing on the sticker explains who is paid'],
    doNow: 'If it is odd or new, ask staff (in person), or type the official website into your browser instead.',
    try: ['qr-code'], read: 'check-before-you-click' },
  { id: 'deepfake', term: 'Deepfake voice or video', aka: ['AI voice', 'AI face'],
    plain: 'A computer imitation of a real person’s face or voice, made from short clips they posted online. It can be convincing, and it can only be defeated by calling the actual person on their usual number.',
    tells: ['Bad video quality blamed on “travel”', 'Answers that dodge family details', 'Money needed before anyone else can be told'],
    doNow: 'End it, phone their saved number, wake a family member. A family check-in routine kills this scam.',
    try: ['deepfake-video', 'relative', 'voice-note'], read: 'when-the-voice-sounds-real' },
  { id: 'mule', term: 'Money mule', aka: ['pass the money on'],
    plain: 'Someone is paid to “just receive and transfer” money through their own account. What they are moving is stolen money, and when the victims report it, the transfers come back to the mule’s name.',
    tells: ['Easy work: receive, keep a cut, forward', 'Payments from strangers', '“You’ll be safe because you didn’t ask who sent it”'],
    doNow: 'Never let money pass through your account for others. If you already have, tell your bank before they tell you.',
    try: ['investment', 'job-offer'], read: ''},
  { id: 'job-scam', term: 'Job and task scam', aka: ['easy daily pay'],
    plain: 'Work that pays strangely well for minutes a day: rating products, “boosting” app orders, or a remote role needing an “onboarding fee” first. The job is a machine for collecting your money and details.',
    tells: ['Pay before any real task', 'Interview only by chat', 'Your “earnings” require deposits to unlock'],
    doNow: 'Stop. Real employers pay you; you do not pay them. Report the account.',
    try: ['job-offer'], read: 'before-you-reply-to-that-text' },
  { id: 'secrecy', term: 'The secrecy demand', aka: ['tell no one'],
    plain: 'The clearest sign there is: “do not tell your family, your bank or the police.” Scammers need isolation the way fires need air. Every honest process — a court, a bank, a hospital — survives you asking a second person.',
    tells: ['“Private case”', '“Do not tell your spouse”', '“Don’t hang up before the officer calls back”'],
    doNow: 'Tell someone now — that is the antidote. Then verify through official lines together.',
    try: ['deepfake-video', 'two-step', 'family-lunch', 'voice-note'], read: 'our-family-scam-plan' },
  { id: 'grooming', term: 'Slowing you down (grooming)', aka: ['warm-up chats'],
    plain: 'Not all pressure is hurry. Some scammers spend weeks being pleasant, helpful and interested until you would do them a favour. Friendliness can also be the trap — the ask works because refusing a friend feels rude.',
    tells: ['Very warm, very fast closeness', 'A “private” group invited by chat', 'Small favours asked before the big one'],
    doNow: 'The rule holds for friends too: no money, codes or clicks over messages. Meet offline before anything is owed.',
    try: ['romance-turn', 'investment'], read: 'our-family-scam-plan' },
  { id: 'lookalike', term: 'Look-alike address', aka: ['fake website', 'copycat domain'],
    plain: 'A website whose name borrows most letters of the real one (shopee-pay.com for shopee.sg, or a hyphen someone won’t notice). The page can carry the right logo and fonts for about two dollars.',
    tells: ['Extra hyphen, “-pay”, “help-”, odd ending', 'You only ever arrived there through the message', 'Asks things the real site could do inside your account'],
    doNow: 'Leave. Find the site through your own bookmarks, app or search typing the whole name.',
    try: ['refund-overpay', 'anxious-buyer', 'singpass', 'toll-summons'], read: 'check-before-you-click' },
  { id: 'recovery', term: 'Recovery scam', aka: ['the man who will get it back'],
    plain: 'After a scam, someone claims they can retrieve your money — for a fee, obviously. They find victim lists (or talk on comment sections). Nothing they promise is possible and their “bank” is theirs.',
    tells: ['They contact you about a loss you mentioned', 'A legal or hacking team that “works for you”', 'Advance fees to unlock “recovered funds”'],
    doNow: 'Only your own bank, police and regulator can act. Never hire a stranger who finds you.',
    try: ['recovery-call'], read: 'if-you-think-you-have-been-scammed' },
  { id: 'gift-card', term: 'Gift-card payment', aka: ['scratch the back', 'card numbers'],
    plain: 'A demand to pay in numbers scratched off supermarket cards. Gift cards were made for presents; scammers use them because once the numbers leave your hand, the money is untraceable and gone within minutes. No government, bank, courier or grandchild legitimately asks for this.',
    tells: ['Payment “rules” involving gift or e-commerce cards', 'Read out or photograph the code on the back', 'A story about a discount, surprise or errand'],
    doNow: 'Stop. No card ever leaves your bag. Ring the relative on a number you saved, and report the chat.',
    try: ['gift-cards'], read: 'is-it-really-them' },
  { id: 'remote-access', term: 'Remote-access “support”', aka: ['screen sharing', 'the viewer app'],
    plain: 'A pop-up or caller says your computer or account is in trouble and offers to “see” or fix it — after you install a small viewer or share your screen. From inside that window they watch you type, change things and approve transfers, while you were told to stay online and say nothing.',
    tells: ['A warning showing a phone number of its own choosing', 'You are guided to download, or to tap “share my screen”', 'Asked to keep the call live while you open banking'],
    doNow: 'Close the window, restart if you installed something, and from another phone call your bank if anything was open. Real support never comes to find you first.',
    try: ['popup-lockdown', 'sim-swap-code'], read: 'check-before-you-click' },
  { id: 'fake-helpline', term: 'Fake helpline', aka: ['the ad on top', 'the “number I looked up”'],
    plain: 'Verification itself can be booby-trapped. Scammers buy the top search result for a bank’s or agency’s helpline number, or plant one on a fake notice, so the call-back you were told to make lands on their desk. The script even congratulates you for calling to check.',
    tells: ['A “support” number costing advertising above the real one', 'They praise your caution, then keep you on the line', 'A safety account, stop-transfer or code reading appears in the call'],
    doNow: 'Ring only numbers printed on your own card, statement or letterbox paperwork — or use the official app you installed yourself.',
    try: ['fake-helpline', 'toll-summons'], read: 'is-it-really-them' },
]

/** Match a game/result flag label to a dictionary entry, so chips can link to meaning. */
export function glossaryForFlag(flag: string): GlossaryEntry | undefined {
  const f = flag.toLowerCase()
  const direct = glossary.find((g) => g.term.toLowerCase() === f)
  if (direct) return direct
  if (/urgency|deadline|hurry/.test(f)) return glossary.find((g) => g.id === 'urgency')
  if (/asks for money|payment|pay/.test(f)) return glossary.find((g) => g.id === 'advance-fee')
  if (/code|otp/.test(f)) return glossary.find((g) => g.id === 'otp')
  if (/link|domain|website/.test(f)) return glossary.find((g) => g.id === 'lookalike')
  if (/impress|official|police|fine|threat|arrest/.test(f)) return glossary.find((g) => g.id === 'authority')
  if (/frightening|afraid|scared|secret|do not tell/.test(f)) return glossary.find((g) => g.id === 'secrecy')
  if (/impersonat|pretends|cloned|person you know|voice|video/.test(f)) return glossary.find((g) => g.id === 'impersonation')
  if (/unexpected|unsolicited|out of nowhere/.test(f)) return glossary.find((g) => g.id === 'phishing')
  if (/gift ?cards?/.test(f)) return glossary.find((g) => g.id === 'gift-card')
  if (/remote|screen shar|viewer app|pop.?up|official logo/.test(f)) return glossary.find((g) => g.id === 'remote-access')
  if (/helpline|call.?back|searched number/.test(f)) return glossary.find((g) => g.id === 'fake-helpline')
  if (/safe account|safety account/.test(f)) return glossary.find((g) => g.id === 'safe-account')
  return undefined
}
