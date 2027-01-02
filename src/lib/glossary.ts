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
  /** other dictionary ids worth reading next */
  also?: string[]
}

export const glossary: GlossaryEntry[] = [
  { id: 'phishing', term: 'Phishing', aka: ['fake message', 'bank text'],
    plain: 'A message that copies a real organisation — your bank, a courier, a government app — to make you click a link or hand over a detail. It is not aimed at one person; thousands get the same message, hoping one replies.',
    tells: ['A link you did not ask for', 'Names that almost match', 'Worry dressed up as a “notice”'],
    doNow: 'Do not click. Open the real app or type the official website yourself, and check there.',
    try: ['bank-alert', 'singpass', 'parcel', 'toll-summons', 'tax-refund'], read: 'check-before-you-click',
    also: ['smishing', 'lookalike', 'otp'] },
  { id: 'smishing', term: 'Smishing', aka: ['SMS scam', 'text scam'],
    plain: 'Phishing delivered by text message. Screens look friendly and short, which is exactly why a link in a text gets tapped without thinking.',
    tells: ['Comes from a mobile number, not the organisation', 'Asks you to “update”, “verify” or “pay” today'],
    doNow: 'If you think the matter could be real, check in the organisation’s own app — never through the text.',
    try: ['parcel', 'utility-shutdown', 'imessage-token', 'one-ring', 'camera-lure', 'cpf-true-topup'], read: 'before-you-reply-to-that-text',
    also: ['phishing', 'wangiri', 'gov-takeover'] },
  { id: 'vishing', term: 'Vishing', aka: ['voice phishing', 'automated call'],
    plain: 'A phone call (or robocall) that pretends to be a bank, utility or government office. Automated voices say “press 1”; live callers sound calm and official because they are reading from a script.',
    tells: ['You did not call them', 'A threat with a deadline', 'They keep you on the line “to help”'],
    doNow: 'Hang up. Call back on a number you already have — from your bill, card or official site.',
    try: ['utility-shutdown', 'government-call', 'recovery-call', 'fake-helpline', 'sim-swap-code'], read: 'you-are-allowed-to-hang-up',
    also: ['spoofing', 'fake-helpline', 'authority'] },
  { id: 'spoofing', term: 'Spoofing', aka: ['fake caller ID'],
    plain: 'Making a call or message appear to come from a trusted number — even your own bank’s real hotline.caller ID can be typed in like text on a page, so it proves nothing.',
    tells: ['Number matches one you recognise', 'But the call came out of nowhere', 'It asks you to do something'],
    doNow: 'End the call and ring the number on the back of your card yourself.',
    try: ['bank-alert', 'relative', 'sim-swap-code'], read: 'is-it-really-them',
    also: ['vishing', 'deepfake', 'impersonation'] },
  { id: 'otp', term: 'One-time passcode (OTP)', aka: ['verification code', 'one-time code', 'passcode'],
    plain: 'The 4–8 digit number your bank or phone company sends to prove a request came to YOUR device. Its entire job is to open a door. A genuine company will never ask you to read it out to anyone.',
    tells: ['Someone asks for the code “to stop a scam” or “to secure your account”', 'It arrives just after a call or chat you did not start'],
    doNow: 'Never share it. Whoever asked for it has your door key. If you already did, call your bank immediately.',
    try: ['two-step', 'deepfake-video', 'bank-alert', 'sim-swap-code', 'fake-helpline'], read: 'check-before-you-click',
    also: ['token-approval', 'mule', 'singpass-misuse'] },
  { id: 'impersonation', term: 'Impersonation', aka: ['the person you know', 'cloned account'],
    plain: 'The scam wears a familiar face: your director, a grandchild, a bank officer, sometimes all three at once. Accounts get cloned, numbers get invented, and now voices and video can be copied too.',
    tells: ['Wrong channel (a “family member” on a new number)', 'A feeling of closeness or duty used as pressure', '“Don’t tell anyone”'],
    doNow: 'Verify outside the channel it arrived on: call the saved number, or knock on a real door.',
    try: ['boss-favour', 'relative', 'deepfake-video', 'voice-note', 'gift-cards'], read: 'is-it-really-them',
    also: ['liveness-theft', 'deepfake', 'secrecy'] },
  { id: 'authority', term: 'Authority play', aka: ['the officer', 'the inspector'],
    plain: 'Someone borrows the weight of police, courts, tax offices or hospitals to make you obey: uniform photos, badge numbers, “legal action”. Real officers expect you to verify through official lines; fake ones panic when you do.',
    tells: ['Badge, uniform, threatening accents', 'Cannot be called back on the office line', 'Your case is “secret”'],
    doNow: 'Hang up and call the agency’s published number — you find it, they do not give it to you.',
    try: ['government-call', 'two-step', 'toll-summons', 'popup-lockdown', 'insurance-policy', 'cash-collection', 'ica-detained', 'debt-rescue'], read: 'is-it-really-them',
    also: ['fake-helpline', 'safe-account', 'doorstep'] },
  { id: 'urgency', term: 'Manufactured urgency', aka: ['the ticking clock'],
    plain: 'Almost every scam runs on a deadline: two hours, tonight, before your account closes in 24 hours. The clock does not exist. It is there so you act before you think — or ask.',
    tells: ['“Immediately”, “today only”, “within X hours”', 'Any time you feel a push in your chest'],
    doNow: 'Deliberately slow down. If it is real, it can wait an hour while you ask someone.',
    try: ['utility-shutdown', 'job-offer', 'prize-fee', 'gift-cards', 'toll-summons'], read: 'why-scams-work-on-clever-people',
    also: ['secrecy', 'advance-fee'] },
  { id: 'advance-fee', term: 'Advance-fee trick', aka: ['pay to get paid'],
    plain: 'A big promise — prize, refund, loan, salary — that needs one small payment first. Once you pay, the promise grows and the fees keep coming. The “small fee” is the actual scam.',
    tells: ['You won or receive something you did not apply for', 'A “small” processing fee, tax or charge', 'Fees that keep changing names'],
    doNow: 'No legitimate prize or refund asks the winner to pay. Stop, report, block.',
    try: ['prize-fee', 'crypto-kiosk', 'lucky-number', 'closure-refund'], read: 'why-scams-work-on-clever-people',
    also: ['loan-trap', 'refund-scam', 'charity-scam'] },
  { id: 'safe-account', term: 'The “safe account” lie', aka: ['move your money', 'safety account'],
    plain: 'A caller insists your money is at risk and must be moved to a “safe account”, held back for an investigation, or secured through a friendly-looking transfer. There is no safe account. Only theirs.',
    tells: ['Move money to protect it', 'Secrecy from family and even the real bank', '“We’ll need your OTP to move it”'],
    doNow: 'End the conversation. Your bank never asks you to move funds to escape danger.',
    try: ['two-step', 'government-call', 'fake-helpline'], read: 'if-you-think-you-have-been-scammed',
    also: ['authority', 'secrecy', 'cpf-unlock'] },
  { id: 'romance', term: 'Romance scam', aka: ['the match', 'fast love'],
    plain: 'Weeks of affection built in chat, often with a stolen photo and a job overseas. When the feeling is deepest, the ask arrives: a fee, a ticket, a medical bill. Each payment is followed by a bigger story.',
    tells: ['Never meets face to face', 'Moves the chat off the dating site fast', 'Money emergencies within weeks of love'],
    doNow: 'Send nothing. Tell one person you trust, then report the profile. Kindness is not what is being tested.',
    try: ['romance-turn'], read: 'why-scams-work-on-clever-people',
    also: ['grooming', 'investment'] },
  { id: 'investment', term: 'Guaranteed-return scam', aka: ['the trading group', 'pig butchering'],
    plain: 'A friendly group (often grown from a dating match or random chat) shows profit screenshots and small “wins”. Withdrawals then need “taxes” and “upgrades”. The platform is a slideshow pretending to be an exchange.',
    tells: ['Guaranteed returns', 'Profits you can see but not quite withdraw', 'Members who all praise the mentor'],
    doNow: 'Stop adding money. Screenshot everything, report it, and check the firm on the regulator’s official list.',
    try: ['investment', 'crypto-kiosk', 'investment-mentor', 'seminar-lunch', 'star-endorsement', 'seed-phrase'], read: 'why-scams-work-on-clever-people',
    also: ['cpf-unlock', 'mule', 'liveness-theft'] },
  { id: 'invoice-swap', term: 'Payment-detail swap', aka: ['invoice fraud', 'new bank account'],
    plain: 'A familiar supplier or relative emails with “updated bank details” for the next payment. The new account belongs to a mule, not your supplier.',
    tells: ['Bank details change suddenly', 'Same logo, different sending address', 'A deadline to pay “today”'],
    doNow: 'Never update from the email. Call your supplier on the number you already saved, and confirm.',
    try: ['refund-overpay', 'boss-favour'], read: 'is-it-really-them',
    also: ['refund-scam', 'mule'] },
  { id: 'refund-scam', term: 'Fake refund call', aka: ['recovery caller', 'over-refund'],
    plain: 'Two directions, one trick: someone says a refund is coming but needs a small fee first, or says you were over-paid and must send some back. Both invent money that does not exist.',
    tells: ['Refund you did not request', 'Asks to fix something through a link or transfer', 'Call comes days after a real purchase'],
    doNow: 'Open the shop or bank app yourself and look. Real corrections happen inside the app, not in a chat.',
    try: ['recovery-call', 'refund-overpay', 'refund-proper', 'tax-refund', 'seed-phrase','tax-bill'], read: 'if-you-think-you-have-been-scammed',
    also: ['advance-fee', 'gov-takeover'] },
  { id: 'quishing', term: 'QR-code scam', aka: ['quishing', 'sticker over code'],
    plain: 'A printed or screenshotted QR code that points to a fake payment page — sometimes stuck right over a real code in a carpark or shop. Scanning hides the address until it is too late.',
    tells: ['Sticker over an official code', 'Payment page inside a chat app', 'Nothing on the sticker explains who is paid'],
    doNow: 'If it is odd or new, ask staff (in person), or type the official website into your browser instead.',
    try: ['qr-code', 'wedding-invite','aircon-promo'], read: 'check-before-you-click',
    also: ['ride-fare', 'lookalike'] },
  { id: 'deepfake', term: 'Deepfake voice or video', aka: ['AI voice', 'AI face'],
    plain: 'A computer imitation of a real person’s face or voice, made from short clips they posted online. It can be convincing, and it can only be defeated by calling the actual person on their usual number.',
    tells: ['Bad video quality blamed on “travel”', 'Answers that dodge family details', 'Money needed before anyone else can be told'],
    doNow: 'End it, phone their saved number, wake a family member. A family check-in routine kills this scam.',
    try: ['deepfake-video', 'relative', 'voice-note', 'family-protocol', 'star-endorsement', 'id-selfie'], read: 'when-the-voice-sounds-real',
    also: ['liveness-theft', 'impersonation', 'secrecy'] },
  { id: 'mule', term: 'Money mule', aka: ['pass the money on'],
    plain: 'Someone is paid to “just receive and transfer” money through their own account. What they are moving is stolen money, and when the victims report it, the transfers come back to the mule’s name.',
    tells: ['Easy work: receive, keep a cut, forward', 'Payments from strangers', '“You’ll be safe because you didn’t ask who sent it”'],
    doNow: 'Never let money pass through your account for others. If you already have, tell your bank before they tell you.',
    try: ['investment', 'job-offer', 'mule-job', 'approval-flood', 'wrong-transfer'], read: '',
    also: ['singpass-misuse', 'safe-account'] },
  { id: 'job-scam', term: 'Job and task scam', aka: ['easy daily pay'],
    plain: 'Work that pays strangely well for minutes a day: rating products, “boosting” app orders, or a remote role needing an “onboarding fee” first. The job is a machine for collecting your money and details.',
    tells: ['Pay before any real task', 'Interview only by chat', 'Your “earnings” require deposits to unlock'],
    doNow: 'Stop. Real employers pay you; you do not pay them. Report the account.',
    try: ['job-offer', 'task-commission', 'investment-mentor'], read: 'before-you-reply-to-that-text',
    also: ['mule', 'advance-fee'] },
  { id: 'secrecy', term: 'The secrecy demand', aka: ['tell no one'],
    plain: 'The clearest sign there is: “do not tell your family, your bank or the police.” Scammers need isolation the way fires need air. Every honest process — a court, a bank, a hospital — survives you asking a second person.',
    tells: ['“Private case”', '“Do not tell your spouse”', '“Don’t hang up before the officer calls back”'],
    doNow: 'Tell someone now — that is the antidote. Then verify through official lines together.',
    try: ['deepfake-video', 'two-step', 'family-lunch', 'voice-note'], read: 'our-family-scam-plan',
    also: ['urgency', 'impersonation'] },
  { id: 'grooming', term: 'Slowing you down (grooming)', aka: ['warm-up chats'],
    plain: 'Not all pressure is hurry. Some scammers spend weeks being pleasant, helpful and interested until you would do them a favour. Friendliness can also be the trap — the ask works because refusing a friend feels rude.',
    tells: ['Very warm, very fast closeness', 'A “private” group invited by chat', 'Small favours asked before the big one'],
    doNow: 'The rule holds for friends too: no money, codes or clicks over messages. Meet offline before anything is owed.',
    try: ['romance-turn', 'investment'], read: 'our-family-scam-plan',
    also: ['romance', 'investment'] },
  { id: 'lookalike', term: 'Look-alike address', aka: ['fake website', 'copycat domain'],
    plain: 'A website whose name borrows most letters of the real one (shopee-pay.com for shopee.sg, or a hyphen someone won’t notice). The page can carry the right logo and fonts for about two dollars.',
    tells: ['Extra hyphen, “-pay”, “help-”, odd ending', 'You only ever arrived there through the message', 'Asks things the real site could do inside your account'],
    doNow: 'Leave. Find the site through your own bookmarks, app or search typing the whole name.',
    try: ['refund-overpay', 'anxious-buyer', 'singpass', 'toll-summons'], read: 'check-before-you-click',
    also: ['fake-listing', 'gov-takeover', 'smishing'] },
  { id: 'recovery', term: 'Recovery scam', aka: ['the man who will get it back'],
    plain: 'After a scam, someone claims they can retrieve your money — for a fee, obviously. They find victim lists (or talk on comment sections). Nothing they promise is possible and their “bank” is theirs.',
    tells: ['They contact you about a loss you mentioned', 'A legal or hacking team that “works for you”', 'Advance fees to unlock “recovered funds”'],
    doNow: 'Only your own bank, police and regulator can act. Never hire a stranger who finds you.',
    try: ['recovery-call'], read: 'if-you-think-you-have-been-scammed',
    also: ['refund-scam', 'advance-fee'] },
  { id: 'gift-card', term: 'Gift-card payment', aka: ['scratch the back', 'card numbers'],
    plain: 'A demand to pay in numbers scratched off supermarket cards. Gift cards were made for presents; scammers use them because once the numbers leave your hand, the money is untraceable and gone within minutes. No government, bank, courier or grandchild legitimately asks for this.',
    tells: ['Payment “rules” involving gift or e-commerce cards', 'Read out or photograph the code on the back', 'A story about a discount, surprise or errand'],
    doNow: 'Stop. No card ever leaves your bag. Ring the relative on a number you saved, and report the chat.',
    try: ['gift-cards'], read: 'is-it-really-them',
    also: ['advance-fee', 'doorstep'] },
  { id: 'remote-access', term: 'Remote-access “support”', aka: ['screen sharing', 'the viewer app'],
    plain: 'A pop-up or caller says your computer or account is in trouble and offers to “see” or fix it — after you install a small viewer or share your screen. From inside that window they watch you type, change things and approve transfers, while you were told to stay online and say nothing.',
    tells: ['A warning showing a phone number of its own choosing', 'You are guided to download, or to tap “share my screen”', 'Asked to keep the call live while you open banking'],
    doNow: 'Close the window, restart if you installed something, and from another phone call your bank if anything was open. Real support never comes to find you first.',
    try: ['popup-lockdown', 'sim-swap-code'], read: 'check-before-you-click',
    also: ['tech-support', 'liveness-theft'] },
    { id: 'ride-fare', term: 'Transport-app “adjustment”', aka: ['the driver who texted first', 'fare link'],
    plain: 'A driver or “support” messages before or after a ride: a fare changed, a lost item needs a fee, a cancellation charge is waiting — all settled outside the app, through a link or cash in hand. Real trips settle inside themselves. The app is both the receipt and the witness; anything that bypasses it is a different trip entirely.',
    tells: ['Payment link sent by the driver, not the platform', 'Small urgent charges and fear of bigger ones', 'Cash offered as the only route'],
    doNow: 'Open your own trip: if the issue is real, support is there. Never pay off-app. Block and report; the plate and number are worth thirty seconds to you and a week to them.',
    try: ['ride-driver', 'qr-code', 'anxious-buyer'], read: 'check-before-you-click',
    also: ['fake-buyer', 'quishing'] },
{ id: 'fake-listing', term: 'Pre-order / fake listing', aka: ['deposit never shipped', 'the seller in chat'],
    plain: 'Goods that exist only as a photograph — trading cards, collectables, a “batch arriving next month”. A deposit is asked for outside the app, “to hold your set”. Later there is always one more fee before a delivery that cannot come, because nothing was ever on order.',
    tells: ['Payment to a bank account instead of the platform checkout', 'A rare item cheap, and “today only”', 'New fees appearing after you pay'],
    doNow: 'Pay in-app with tracked delivery, or at a shop you can visit. Every fee that arrives after payment is the actual scam.',
    try: ['pokemon-preorder', 'anxious-buyer', 'paid-truly'], read: 'check-before-you-click',
    also: ['advance-fee', 'ride-fare'] },
  { id: 'wangiri', term: 'One-ring call', aka: ['wangiri', 'the call that hung up', 'missed call bait'],
    plain: 'A missed call from a strange number that rang once — the bait is politeness. Those who ring back connect to a premium line billed every minute, and answering flags the number as live for the next wave.',
    tells: ['One ring, often foreign or mobile', 'No voicemail, no message with a reason', 'A number you half-believe you recognise'],
    doNow: 'Never ring back. Block, report in the ScamShield app, forget it. Important calls leave a message.',
    try: ['one-ring'], read: 'before-you-reply-to-that-text',
    also: ['smishing', 'phishing'] },
  { id: 'token-approval', term: 'Approval-prompt pressure', aka: ['approve, approve, approve', 'fake “is this you?”'],
    plain: 'Your own bank’s real security pop-up asks “Is this you?” — and a caller who reaches you seconds later says “press approve so we can catch the hacker”. Approving is not checking; it is signing. The prompt is genuine, the caller is not.',
    tells: ['A prompt you did not start, followed by a call that “helps”', 'Being kept on the line while you decide', 'Deadline language arriving at odd hours'],
    doNow: 'Decline what you did not start, hang up, and ring the number on your card yourself. No fraud team coaches approvals over the phone.',
    try: ['approval-flood', 'two-step', 'sim-swap-code'], read: 'check-before-you-click',
    also: ['otp', 'singpass-misuse'] },
  { id: 'charity-scam', term: 'Fake charity appeal', aka: ['the forwarded photo', 'surgery tomorrow'],
    plain: 'A moving photo — a child, a flood, a temple drive — with money to a personal account and a deadline measured in hours. Registered charities publish registration numbers, receipts and their own accounts; fake ones publish only feelings, and sharing them recruits your whole contact list.',
    tells: ['Payment to a person’s name, not an organisation', '“Forward if you care” pressure', 'No way to ask a question without being hurried'],
    doNow: 'Verify the organisation through its own official channel, or pay the institution in the story directly. Kindness never needs a countdown.',
    try: ['charity-appeal'], read: 'is-it-really-them',
    also: ['secrecy', 'advance-fee'] },
  { id: 'doorstep', term: 'Doorstep authority', aka: ['the collector', 'officer at the gate', 'meter man'],
    plain: 'The phone call ends at your front door: a “police collector” for cash and gold, a “utility inspector” with parts to pay for on the spot. Uniforms and cards are costumes; the payment route — cash handed over, kiosk vouchers, a borrowed phone — is the giveaway.',
    tells: ['Authority that arrives unannounced and needs money today', 'A demand to keep it from family “for the investigation”', 'Any official process routed through your lounge'],
    doNow: 'Do not hand anything over. Call the agency or utility on a number from your own bill or letter, in front of them. Real workers wait gladly.',
    try: ['cash-collection', 'gas-officer'], read: 'is-it-really-them',
    also: ['authority', 'safe-account'] },
  { id: 'tech-support', term: 'Tech-support pop-up', aka: ['fake billing warning', 'the order you never placed'],
    plain: 'A screen shouts that charges are queued on your account and gives a support number “before it ships”. Pages cannot queue bank charges; the number reaches the same people who drew the page, and their “fix” installs a viewer app or talks out a payment.',
    tells: ['A warning with a phone number of its own choosing', 'Countdowns and a plea not to close the window', 'Help that needs your bank app open'],
    doNow: 'Close the browser, check the real account inside your own app, and call your bank only from the number on your card.',
    try: ['subscription-warning', 'popup-lockdown'], read: 'check-before-you-click',
    also: ['remote-access', 'urgency'] },
  { id: 'loan-trap', term: 'Loan advance-fee', aka: ['pre-approved loan', 'low-interest offer'],
    plain: 'Texted “approval” for money that never exists — the income is in the fees: stamping, insurance, a good-faith deposit to release it. Some versions are unlicensed moneylending wearing a licence photo, with far worse endings than the fee.',
    tells: ['Credit “approved” by SMS from a mobile number', 'Any fee before any disbursement', 'Rates that sound like a mistake (they are bait)'],
    doNow: 'Do not reply; reply marks you available. Licensed lending needs a channel you chose: the firm’s own office or verified website.',
    try: ['loan-sms', 'prize-fee'], read: 'why-scams-work-on-clever-people',
    also: ['advance-fee', 'mule'] },
  { id: 'malware-app', term: 'Malicious “app” lure', aka: ['the camera app', 'download to view', 'SMS stealer'],
    plain: 'A text or a friend’s hijacked chat says the only way to see the CCTV footage, the unpaid bill, or the “camera fault” is to install a small app. Outside the official store, that app has one quiet job: to copy the one-time codes your bank trusts. Nothing needs clicking twice — the money simply leaves.',
    tells: ['Apps offered by link instead of the store', 'Officials who need your phone to hold their software', 'Install prompts that arrive with a deadline and a refund'],
    doNow: 'Do not install. If you did: power the phone off, use another line to call your bank, then report the number. Apps from messages are not tools — they are visitors.',
    try: ['camera-lure', 'popup-lockdown', 'official-app'], read: 'check-before-you-click',
    also: ['remote-access', 'otp'] },
  { id: 'seed-phrase', term: 'Recovery-phrase request', aka: ['twelve words', 'wallet migration'],
    plain: 'The twelve ordinary words behind a crypto wallet are not a password someone may ask for — they are the vault with the door removed. Exchanges, banks and “insurers” never need them; every request is, by definition, the theft beginning.',
    tells: ['A migration, upgrade or insurance that needs your phrase', 'Countdowns attached to money that should simply be safe', 'Support that offers to “hold” the words for you'],
    doNow: 'Never type them anywhere a message pointed you. Your own device and app show real account changes; anything else is the enemy pretending to be the locksmith.',
    try: ['seed-phrase'], read: 'check-before-you-click',
    also: ['otp', 'singpass-misuse'] },
  { id: 'renovation', term: 'Deposit-first renovation', aka: ['the contractor in chat', 'price ends Friday'],
    plain: 'An easy quote from a new number, half the money today to “lock materials”, cash or transfer to dodge paperwork — then crews that vanish and costs that “just” grew. Trades that fear a contract are confessing without one.',
    tells: ['Deposits demanded before anything begins', 'Discounts for paying off-paper', 'Every problem after day one costs more money'],
    doNow: 'Written quote, registration, signed contract, milestone payments — and time. A real firm hands these over gladly; the request itself is the test, and the fake ones fail it.',
    try: ['renovation-deposit'], read: 'check-before-you-click',
    also: ['advance-fee', 'fake-listing'] },
  { id: 'gov-takeover', term: 'Fake government payouts', aka: ['voucher phishing', 'the expiring credit'],
    plain: 'A text “from the government” about vouchers, rebates or payouts about to lapse, claimed through a clever look-alike address — and increasingly asking not for your bank but for a login, a Telegram or Singpass code: the account itself, so it can borrow your voice to your family at no charge.',
    tells: ['Sender that is not gov.sg, or a link outside the official prefix', '“Expires this week”, then a code to “speed it up”', 'Whatever it asks, you did not start it today'],
    doNow: 'Type the one official address (voucher.redeem.gov.sg) or open your own app: real credits wait patiently. Never key a code from a stranger’s page.',
    try: ['voucher-link', 'gov-sms-true'], read: 'check-before-you-click',
    also: ['singpass-misuse', 'urgency'] },
  { id: 'fake-buyer', term: 'The too-eager buyer', aka: ['seller phishing', 'payment pending'],
    plain: 'The eager buyer of your second-hand anything has already “paid” — via a link or QR the seller must open to “verify”. Collections never require the collector to click: the page harvests bank log-ins, and platforms protect payment only from inside themselves.',
    tells: ['A buyer arriving with payment proof in hand', 'A link or QR to confirm what you receive', 'Rush about tonight’s collection'],
    doNow: 'Keep chat and payment in-app; money must actually sit in your account before the item leaves your hand. No seller task is ever a “verification”.',
    try: ['fake-buyer', 'anxious-buyer'], read: 'check-before-you-click',
    also: ['lookalike', 'invoice-swap'] },
  { id: 'debt-relief', term: 'Debt-rescue fee', aka: ['the bankruptcy bureau', 'relief retainer'],
    plain: 'A caller says courts are coming, and a bureau can place you into a protection scheme for a retainer — sometimes even lending you the retainer. The file, the list, the bureau: invented. The fee was the whole product; the loan makes it a trap with two jaws.',
    tells: ['First contact ever, about a court you have never seen', 'A fee to stop something that has no dates yet', 'A “lending partner” for the fee itself'],
    doNow: 'Hang up; if debt is real, go to the country’s free, published counselling service through a number you found, and tell one person at home.',
    try: ['debt-rescue'], read: 'if-you-think-you-have-been-scammed',
    also: ['advance-fee', 'authority'] },
  { id: 'liveness-theft', term: 'Face-scan harvesting', aka: ['the blink request', 'video “verification”'],
    plain: 'A “compliance officer” on video asks you to hold up your NRIC and blink or turn your head, to unfreeze an account. Nothing is frozen: the recording is sold or used to beat real face-checks elsewhere, and the “you” that applies for loans next month has your face.',
    tells: ['Face-camera work demanded by someone who contacted you', 'NRIC raised to the lens like a signature', 'Deadlines (“release window closes at five”)'],
    doNow: 'No institution verifies you with your face on its own call — it already holds you on file. End it; if you recorded, call the bank from your card and report identity misuse that same day.',
    try: ['id-selfie', 'deepfake-video'], read: 'when-the-voice-sounds-real',
    also: ['deepfake', 'singpass-misuse'] },
  { id: 'singpass-misuse', term: 'Credential-borrowing', aka: ['send your Singpass', 'the “verification login”'],
    plain: 'A “recruiter”, “agent” or “support desk” needs you to log in, screenshot your Singpass, or authorise MyInfo “to activate” a job, refund or line. With your government log-in they can become your name — lines, accounts and payouts follow the identity, not the money.',
    tells: ['Log-in asked as the first step, never the last', 'Payment (advance, refund) conditioned on authentication', 'Rush: “authorise within the hour”, always from them, never from gov.sg or the institution’s own app'],
    doNow: 'Your Singpass is the key to you; a real employer never needs it in hand. If shared, reset via the official app, report to police and to the agency’s own published helpdesk.',
    try: ['singpass-job', 'sim-swap-code'], read: 'check-before-you-click',
    also: ['otp', 'mule'] },
  { id: 'cpf-unlock', term: '“Withdraw your CPF early”', aka: ['the renunciation route', 'tax-free exit filing'],
    plain: 'An “advisory office” can release your full CPF now — through a clever filing: renounce citizenship or PR, take a lump sum abroad, pay their fee. CPF is retirement money protected by boring law; the only thing these filings release is your savings leaving.',
    tells: ['A fee to unlock money already yours', 'Status documents on the table', 'Official logos and a circular number quoted from nowhere real'],
    doNow: 'Verify at cpf.gov.sg or the helpline you find yourself; CPF’s own channels say plainly no such exit route exists. Tell two people before signing anything with “renounce” on it.',
    try: ['cpf-renounce', 'cpf-true-topup', 'government-call'], read: 'why-scams-work-on-clever-people',
    also: ['safe-account', 'authority'] },
  { id: 'rule-costume', term: 'Rule-change costume', aka: ['the new-law notice', 're-registration scam'],
    plain: 'When a real rule changes (the 2027 NRIC-authentication rules, tax season, new passport formats), scam operators print the change in their own words and bolt a “re-” onto your day: re-verify, re-register, re-confirm. Real rule-changes tell you things, and ask for nothing; the fake variety cannot stop asking.',
    tells: ['An urgency invented on top of a law that has none', 'A form, fee or file for “compliance”, sent by someone new', 'The regulator’s name doing the asking its own notice forbids'],
    doNow: 'Read the law from the regulator’s own published page, not the notice quoting it. If the genuine version needs nothing of you, this version is the impostor.',
    try: ['nric-compliance', 'nric-true', 'tax-bill'], read: 'check-before-you-click' },
  { id: 'fake-helpline', term: 'Fake helpline', aka: ['the ad on top', 'the “number I looked up”'],
    plain: 'Verification itself can be booby-trapped. Scammers buy the top search result for a bank’s or agency’s helpline number, or plant one on a fake notice, so the call-back you were told to make lands on their desk. The script even congratulates you for calling to check.',
    tells: ['A “support” number costing advertising above the real one', 'They praise your caution, then keep you on the line', 'A safety account, stop-transfer or code reading appears in the call'],
    doNow: 'Ring only numbers printed on your own card, statement or letterbox paperwork — or use the official app you installed yourself.',
    try: ['fake-helpline', 'toll-summons'], read: 'is-it-really-them',
    also: ['lookalike', 'vishing'] },
]

/** Match a game/result flag label to a dictionary entry, so chips can link to meaning. */
export function glossaryForFlag(flag: string): GlossaryEntry | undefined {
  const f = flag.toLowerCase()
  const byId = (id: string) => glossary.find((g) => g.id === id)
  const direct = glossary.find((g) => g.term.toLowerCase() === f)
  if (direct) return direct
  if (/urgency|deadline|hurry|pressure|tonight|empty slots/.test(f)) return byId('urgency')
  if (/outside the (platform|app|checkout)|pre-?order/.test(f)) return byId('fake-listing')
  if (/personal.*account|someone else|third[- ]party|different.*account|new bank account/.test(f)) return byId('invoice-swap')
  if (/download|install.*app|apk|camera footage|cctv/.test(f)) return byId('malware-app')
  if (/recovery phrase|twelve words|seed/.test(f)) return byId('seed-phrase')
  if (/contractor|renovation|deposit.*material|no paperwork/.test(f)) return byId('renovation')
  if (/voucher|payout (out of nowhere)?|fee first|retainer/.test(f)) return byId(f.includes('fee') || f.includes('retainer') ? 'debt-relief' : 'gov-takeover')
  if (/face|selfie|blink|liveness/.test(f)) return byId('liveness-theft')
  if (/singpass|login|log-in|myinfo|credential/.test(f)) return byId('singpass-misuse')
  if (/look.?alike/.test(f)) return byId('lookalike')
  if (/information|identity|nric/.test(f)) return byId('rule-costume')
  if (/code you will get|six digits|release.*code/.test(f)) return byId('otp')
  if (/festival|angbao|gift.*double|share to/.test(f)) return byId('advance-fee')
  if (/cpf|citizenship|renounc/.test(f)) return byId('cpf-unlock')
  if (/re-?regist|compliance|gazett/.test(f)) return byId('rule-costume')
  if (/keeps changing|changes names|different story/.test(f)) return byId('advance-fee')
  if (/approv/.test(f)) return byId('token-approval')
  if (/pop.?up|billing|unusual (activity|charge)/.test(f)) return byId('tech-support')
  if (/cash handover|cash only|valuabl|doorstep|kiosk|collect|hand over/.test(f)) return byId('doorstep')
  if (/donat|charit|relief|crowdfund/.test(f)) return byId('charity-scam')
  if (/money through your account|forward|settlement agent/.test(f)) return byId('mule')
  if (/pay to work|commission|daily pay|chat-only interview|\btask\b/.test(f)) return byId('job-scam')
  if (/free gift|group pressure|buffet|bring a friend|free lunch/.test(f)) return byId('grooming')
  if (/on the line|stay online|automated voice|callback/.test(f)) return byId('vishing')
  if (/officer|authority/.test(f)) return byId('authority')
  if (/guaranteed/.test(f)) return byId('investment')
  if (/too good|you never entered|excitement/.test(f)) return byId('advance-fee')
  if (/emotional|familiar (voice|face)|old friend|stranger online|never meets/.test(f)) return byId('impersonation')
  if (/asks for money|asks for payment|money|paynow|irreversible/.test(f)) return byId('advance-fee')
  if (/code|otp/.test(f)) return byId('otp')
  if (/driver|ride|fare|drop changed/.test(f)) return byId('ride-fare')
  if (/qr/.test(f)) return byId('quishing')
  if (/link|domain|website|address|attachment/.test(f)) return byId('lookalike')
  if (/impress|official|police|court|fine|threat|arrest/.test(f)) return byId('authority')
  if (/frightening|afraid|scared|secret|keep it from|do not tell|tell no one/.test(f)) return byId('secrecy')
  if (/impersonat|pretends|cloned|person you know|voice|video/.test(f)) return byId('impersonation')
  if (/unexpected|unsolicited|out of nowhere|unknown|foreign|unusual channel|never asked|added without asking/.test(f)) return byId('phishing')
  if (/gift ?cards?/.test(f)) return byId('gift-card')
  if (/remote|screen shar|viewer app|official logo/.test(f)) return byId('remote-access')
  if (/helpline|call.?back|searched number|number you don/.test(f)) return byId('fake-helpline')
  if (/safe account|safety account/.test(f)) return byId('safe-account')
  return undefined
}
