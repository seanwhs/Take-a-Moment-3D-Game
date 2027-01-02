/**
 * Safety Academy content. Pure data — the Academy page renders it, the
 * cheat-sheet builder prints it, My Progress counts it. Old lesson keys
 * (`courseId:title`) are preserved for readers who already marked them done.
 */
export type Lesson = {
  title: string
  minutes: number
  /** Short spoken-style paragraphs. Written for readers, not for security blogs. */
  read: string[]
  /** What to spot / what to do — the takeaway bullets. */
  points: string[]
  /** One optional “try it now” link into the game, dictionary or library. */
  try?: { label: string; to: string }
}

export type QuizQ = { q: string; opts: string[]; a: number; why: string }

export type Pathway = {
  id: string
  title: string
  level: string
  description: string
  lessons: Lesson[]
  /** The module summary shown at the end of the pathway. */
  summary: { lead: string; rules: string[] }
  /** Cheat-sheet material: grouped, shorter than the lessons themselves. */
  cheat: { intro: string; groups: { h: string; items: string[] }[] }
  /** Extra practice links shown under the summary. */
  practise: { label: string; to: string }[]
  /** Retrieval-practice check at the end of the module. */
  quiz: QuizQ[]
}

export const pathways: Pathway[] = [
  {
    id: 'fundamentals',
    title: 'Scam awareness fundamentals',
    level: 'Beginner',
    description: 'Understand urgency, authority, emotional pressure and the pause-and-verify habit. The four lessons every other module stands on.',
    lessons: [
      {
        title: 'Why scams work',
        minutes: 4,
        read: [
          'A scam is not a test of intelligence. It is a script written by people who do this all day, tuned each month to whatever fear or wish is working — and delivered to a thousand phones, needing only one yes.',
          'Every script runs on the same two fuels: WANT (a prize, a return, a lover, a deal) and FEAR (an accident, a fine, a frozen account, a lost pension). Whatever the story, the message is engineered to make you act before you check.',
          'So the real question was never “am I clever enough?” It is “am I quick enough to slow this down?” Speed belongs to them; the pause belongs to you.',
        ],
        points: [
          'Nothing is too good and nothing is too frightening to be a scam.',
          'Feeling rushed is itself the warning sign.',
          'Scammers expect to lose 999 people out of 1,000. Being one of their targets means nothing about you.',
        ],
        try: { label: 'Practise: the redelivery text', to: '/play?s=parcel' },
      },
      {
        title: 'What is live right now',
        minutes: 3,
        read: [
          'Scam styles change with the seasons, like weather. In the first half of 2026 Singapore police reported the biggest ones: e-commerce deals that never ship “pre-orders” (trading cards and collectables were the headline), fake investment “learning groups” advertised under borrowed respectable names, task jobs that pay a dozen dollars to hook you, hijacked WhatsApp accounts asking old friends for emergency loans, and calls from “insurers” about premiums on policies nobody bought.',
          'Two older tricks also grew sharper: courier phishing delivered through blue-bubble chat apps, and authorities demanding cash or gold handed over at the doorstep for “investigations”. The payment leaving your hands in secret, odd vouchers or personal accounts is the shared fingerprint.',
          'The habits that beat them are the old three: Don’t give. Don’t click. Verify. What changes is only which costume the request wears.',
        ],
        points: [
          'Deposits, fees or approvals asked for BEFORE any money or goods arrive: always a stop.',
          'Respectable brand + borrowed chat group + guaranteed returns = the 2026 investment scam uniform.',
          'A family ask on an unfamiliar number still deserves the family question first.',
        ],
        try: { label: 'Practise: the learning group', to: '/play?s=investment-mentor' },
      },
      {
        title: 'The five stages of a scam',
        minutes: 4,
        read: [
          'Every scam walks the same five steps. In The Pause Room the five wall lights show them: Hook, Pressure, Doorway, Harvest, Cash out.',
          'A Hook lands — a worry, a wish, a surprise. Pressure starts a fake clock — tonight, hurry, stay on the line, tell nobody. A Doorway is any step you take inside their story: a click, a reply, a call-back, a transfer, a shared screen. Harvest is them gathering the raw material: a code, your card, or simply your trust. Cash out is the moment money or identity moves out of your hands.',
          'You cannot un-send a cash-out. But every earlier stage can be refused, for free, by a person who knows what stage they are standing in. Naming the stage is the whole defence.',
        ],
        points: [
          'Hook = the feeling. Pressure = the clock. Doorway = your action. Harvest = their gathering. Cash out = gone.',
          'You do not need to judge if the whole story is true. You only need to notice which step is asking something of you.',
          'Every “no” at an early stage costs nothing. Every “yes” makes the next stage cheaper for them.',
        ],
        try: { label: 'See the five stages in the dictionary', to: '/glossary' },
      },
      {
        title: 'Feelings scammers aim for',
        minutes: 3,
        read: [
          'Beyond want and fear, four human feelings do most of the work. Guilt: a parent who “must” help, a secretary who “must” oblige the boss. Duty: an officer, a tax desk, a bank that is “asking you to assist an investigation”. Affection: the match who listens, the grandchild in trouble, the old friend back from abroad.',
          'And then shame — aimed at you after the first yes. Shame keeps people quiet, and quiet keeps the scam running. It is why the same house gets robbed twice by phone.',
          'None of these feelings mean you are weak. They mean the message found the part of you that takes love and responsibility seriously. Scammers are simply in the business of forging those things.',
        ],
        points: [
          'A favour owed, a title borrowed, a familiar voice, a secret kept — those four words cover almost every script.',
          'The more a message says “don’t tell anyone”, the more certain you can be that telling someone is the fix.',
          'If a stranger makes you feel oddly responsible, they are working, not connecting.',
        ],
        try: { label: 'Practise: the boss’s favour', to: '/play?s=boss-favour' },
      },
      {
        title: 'Pause, verify, decide',
        minutes: 4,
        read: [
          'The habit that answers all of it is three moves long. Pause: stop the conversation without agreeing to anything — hang up, close the window, put the phone face-down. Verify: check through a door YOU chose — the number on the back of your card, the official app you installed yourself, a relative’s saved number, a walk into the office. Decide: act on what the verified side shows you, not on what the message claimed.',
          '“Who contacted whom?” is the question that does most of the deciding. If THEY came to YOU with money attached, you may check; you never comply first. If YOU went to a door YOU opened, you can relax and be helped like normal.',
          'A pause costs ten seconds. On this site’s Pause Room you can practise it on a breathing circle mid-message, because the body needs to learn what the brain already knows.',
        ],
        points: [
          'Don’t give — never share a one-time passcode (OTP) or verification code, your password or money, just because a message asks.',
          'Don’t click — don’t click links or open attachments, and never ring a number the message gives.',
          'Verify — through a door you own. Anyone real can survive being checked, and will thank you for it.',
        ],
        try: { label: 'Practice the pause in the 3D room', to: '/play' },
      },
    ],
    summary: {
      lead: 'This module said: scams are engineered feelings, not personal failures. You now know the road they travel (Hook → Pressure → Doorway → Harvest → Cash out), the feelings they borrow, and the three moves that end them.',
      rules: [
        'If it came to you and asks for money, a verification code or a click — you may check, but you never obey first.',
        'Urgency is not information. A ticking clock is the disguise, not the letter inside.',
        'Verify through a door you chose yourself: your card, your app, your contacts, your feet.',
        'A pause is free. Ten honest seconds is the entire defence.',
      ],
    },
    cheat: {
      intro: 'The four fundamentals on one page — the road of a scam, the feelings it uses, and the pause.',
      groups: [
        { h: 'The five stages', items: ['Hook — a worry or a wish lands', 'Pressure — a clock starts: hurry, obey, stay on the line', 'Doorway — any step inside: click, reply, transfer, share', 'Harvest — they gather code, card or confidence', 'Cash out — money or identity leaves your hands. Only the earlier steps are free to refuse.'] },
        { h: 'The two fuels', items: ['FEAR: accident, fine, frozen account, “police”', 'WANT: prize, profit, love, the deal of a lifetime', 'Both arrive fast. Speed itself is the tell.'] },
        { h: 'Three moves', items: ['Pause — end the conversation without agreeing to anything', 'Verify — a door YOU chose: card number, own app, saved contact', 'Decide — only now, with real facts'] },
        { h: 'Free insurance', items: ['No money or verification code is ever “held” until you act', 'Legitimate people can wait an hour, a day, a week', '“Who contacted whom?” answers most messages by itself'] },
      ],
    },
    practise: [
      { label: 'Play The Pause Room', to: '/play' },
      { label: 'Read: Anatomy of a scam (library, from the book)', to: '/library' },
    ],
    quiz: [
      { q: 'A caller says your pension account is compromised and you must move money to a “safe account” today. What is the truest alarm here?', opts: ['The caller used your name', 'The deadline — real protection never races you', 'The company sounded official', 'They knew your bank'], a: 1, why: 'Manufactured urgency is the engine of almost every scam. Real institutions can wait an hour while you check; scripts cannot.' },
      { q: 'Which list runs the five stages of a scam, from first contact to final loss?', opts: ['Hook, Pressure, Doorway, Harvest, Cash out', 'Link, Login, Code, Transfer, Silence', 'Worry, Wish, Click, Call, Forget', 'Hello, Haste, Help, Hint, Home'], a: 0, why: 'Name the stage you are standing in and you can refuse it for free. Cash out is the only stage you cannot undo.' },
      { q: 'A scam message says “tell no one, not even family.” Why is that the loudest flag?', opts: ['It proves the caller is discreet', 'Secrecy prevents the second opinion that kills scams', 'It is usual for legal matters', 'Only police keep cases confidential'], a: 1, why: 'Isolation is the scam’s oxygen. Every honest process survives a second voice in the room.' },
      { q: 'Being targeted by a scam means, most accurately:', opts: ['You were careless', 'You are not clever', 'You were one number in thousands the script was dialling; it is volume, not judgment', 'You must have leaked a password first'], a: 2, why: 'Scripts are tuned to work on someone; falling for one is statistics, not character. Practice converts the statistic.' },
    ],
  },
  {
    id: 'phone',
    title: 'Phone and messaging safety',
    level: 'Beginner',
    description: 'Recognise suspicious calls, texts, messaging accounts and impersonation — and know exactly what to do after you already answered.',
    lessons: [
      {
        title: 'Unexpected calls',
        minutes: 4,
        read: [
          'You did not call them, yet they know something about your money, your parcel, your account or your family. That coincidence is not evidence — caller names and numbers can be typed in like a text message, and first-line scripts begin with “as you know…” precisely because you will fill in the rest.',
          'Robocalls press “1 to speak to an officer”, menus “to avoid suspension”, pleasant voices “to transfer you”. None of these paths were built for your benefit; each one exists to move you from a page you can hang up on to a voice that learns your rhythms.',
          'The good news: no phone call, however official, outranks the rule from Module 1. If they contacted you, you may check through your own door. You never comply from the seat they picked.',
        ],
        points: [
          'Caller ID proves nothing. It is decoration.',
          'Never press digits or “stay on the line to keep your account safe”.',
          '“I’ll call you back on the number from my card/bill” ends 99 out of 100 bad calls. Watch how they react to it — that reaction is the answer.',
        ],
        try: { label: 'Practise: the utility shut-down robocall', to: '/play?s=utility-shutdown' },
      },
      {
        title: 'Texts and chats: what real senders do',
        minutes: 4,
        read: [
          'Compare two messages. One: “Dear customer, your account will be suspended today. Update KYC here: bit.ly…”. The other is the app itself, saying “New device signing in — was this you? YES / NO”. The first arrived; the second lives in a place you opened. That is the whole difference.',
          'Real organisations have stopped texting payment links, and agencies publish it in plain words: they do not ask for money via SMS or WhatsApp. Couriers, banks, hospitals, ministers and the police all repeat it. Scammers copy official signatures and add the one move official senders never make — a deadline and a link.',
          'On chat apps, check the number itself: a new contact wearing your bank’s name or your grandchild’s photo has changed nothing except their disguise. Save your circle once, and treat changed numbers as doors that need a knock.',
        ],
        points: [
          'Informing is normal for official senders. Demanding is not.',
          'No government or bank payment lives inside a text link.',
          'Screenshot evidence, keep the number, report via ScamShield — then delete, without guilt.',
        ],
        try: { label: 'Practise: the Singpass text', to: '/play?s=singpass' },
      },
      {
        title: 'Family impersonation',
        minutes: 4,
        read: [
          '“Mum it’s me, my phone broke. Don’t tell Dad. Please send S$1,800 tonight.” The voice, the name, the school photo — borrowed or grown, in 2026 it takes only a few public seconds to clone both. What the scam cannot fake is your phone’s own memory: the REAL relative lives under the OLD number, and the old number has been answering for years.',
          'The emotion is designed: worry shuts the checking part of the brain down. That is why the plan sits outside the moment. A family verification phrase (agreed at dinner, not in the message) and the standing rule everyone learns: money requests get a callback to the saved number, and being busy is allowed.',
          'If you have already replied and it was the fake — say so to the real person immediately. Their embarrassment lasts a day; your quick warning stops the next copycat from working the whole school chat.',
        ],
        points: [
          'New number + emergency + secrecy = family-scam signature. Always all three; if two show, suspect.',
          'One dial of a saved number ends the episode. Keep a family phrase for the rest.',
          'Practice the callback with real family: it should feel boring. Boring habits survive scary nights.',
        ],
        try: { label: 'Practise: the video call “from my son”', to: '/play?s=deepfake-video' },
      },
      {
        title: 'Verify through another channel',
        minutes: 3,
        read: [
          'Verification is not believing more about the message; it is using a different door. The message arrived through their channel, so check through yours: the number printed on your own card, the official app already logged on, a saved contact, or a physical visit to “check with the actual office”. Any answer that appears inside the original call or chat proves nothing: you’d be interviewing the scammer about the scam.',
          'Time helps you. Scams need speed, so a check placed a night away filters almost all of them. Ask “can you put it in writing / call tomorrow?” and the story collapses or waits — real matters are patient.',
          'When a caller offers to verify for you (“here, dial this, I’ll stay on the line”) they are choosing YOUR door — and a chosen door is a rigged one. Fake helpline numbers even buy the top search spot. The only trusted numbers are the ones already physically yours.',
        ],
        points: [
          'Cross-check means outside the message, not deeper into it.',
          'Delay is part of verification: “call me tomorrow” is a clean test.',
          'Never use a contact detail that the message itself supplied.',
        ],
        try: { label: 'Try the checker on a real message', to: '/check' },
      },
      {
        title: 'If you already answered',
        minutes: 3,
        read: [
          'You picked up, spoke, gave a name. Now what? Good news: a conversation is not a key. Nothing dangerous was unlocked by talking, and a “yes” in your own voice cannot open accounts by itself. What happens NEXT is still entirely yours.',
          'What matters is what they learned: your worry, your schedule, that a number is answered. Expect a richer follow-up that recycles your own details to feel authentic (the “two-step” trick in the Room). Your answer is the same as the first time: hang up, check through your own door, and let time wash the pressure out.',
          'If you typed anything, clicked, or installed anything, it graduates to the clean-up steps — block, remove, report, and call your bank if money or a code touched the story. Those steps are quick and there is no shame in them; they exist precisely for this hour.',
        ],
        points: [
          'Answering ≠ failing. The scam needs a yes, not a hello.',
          'Their strength is memory of your reaction; yours is an unchanged, calm phone.',
          'When doubt grows, act like a spill: contain first (hang up, bank line), analyse later.',
        ],
        try: { label: 'Practise: the text, then the call', to: '/play?s=two-step' },
      },
    ],
    summary: {
      lead: 'This module said: the phone is their front door, so put the check behind yours. Calls that found you are checked by callback; chats are checked by saved numbers; even a long “mistake” conversation was only a hello.',
      rules: [
        'You did not call them? Then you check them through your own card, app or contact list.',
        'No press-1, no stay-on-line, no numbers “held for you”.',
        'Family emergencies go through the saved number and the family phrase — always.',
        'A message that supplied its own verification number supplied a fake one.',
        'Already answered? Nothing lost; hang up, clean up, check.',
      ],
    },
    cheat: {
      intro: 'The phone and chat module, on one fridge-friendly page.',
      groups: [
        { h: 'Before you speak', items: ['Did they come to me? Slow down; nothing they say outranks that fact.', 'Caller name/number can be typed — it proves nothing.', 'Never press digits, stay-hold or “transfer to officer”.'] },
        { h: 'The callback rule', items: ['Ring the saved number (family) or the printed number (bank/bill).', 'Watch how “they” react to a callback — panic is the tell.', 'Verification outside the message only. Inside the message = interview the scam.'] },
        { h: 'Family impersonation script', items: ['New number + emergency + secrecy = suspect at once.', 'Agree a family phrase at dinner, not inside the call.', 'Money night-requests go through one callback. Boring on purpose.'] },
        { h: 'Already answered?', items: ['Talking is harmless; it is what happens AFTER that matters.', 'Screenshot, hang up, block.', 'If you clicked, installed, paid or shared a verification code: clean-up → bank first, then ScamShield 1799.'] },
      ],
    },
    practise: [
      { label: 'Play the phone scenarios', to: '/play' },
      { label: 'Print the fridge card', to: '/card' },
      { label: 'Read: You are allowed to hang up', to: '/library' },
    ],
    quiz: [
      { q: 'Your “bank” calls about a suspicious charge and asks for the code they just sent you. You should:', opts: ['Read it so they can stop the fraud', 'Never share it — hang up and ring the number on your card', 'Type it on their secure line', 'Share only the last digits'], a: 1, why: 'Whoever asks for an OTP holds the door key. No genuine bank desk ever needs the very code its own system sends.' },
      { q: 'The caller ID shows your bank’s real hotline number. That proves:', opts: ['Nothing — caller ID is typed data, it is not identity', 'It is definitely the bank', 'The fraud team exists', 'You can safely stay on the line'], a: 0, why: 'Spoofing is free. Trust is only ever earned by channels you started: the card number, the app, a call you dialled.' },
      { q: 'A recorded voice says your electricity stops tonight unless you press two. Real disconnections run on:', opts: ['Automated voice threats', 'Weeks of paper in your account or on your door — never a robocall ransom', 'Late-night chats', 'SMS payment links'], a: 1, why: 'Utilities bill by the month, not by midnight. Vishing borrows a fear that no legitimate process ever arranges by robot.' },
      { q: 'You called back a bank helpline found at the top of a search and they knew everything. What went wrong?', opts: ['Your account was hacked before', 'Verification can be booby-trapped: ads plant fake helplines — use printed numbers instead', 'Search engines disallow banks', 'You should have texted first'], a: 1, why: 'Bought-top results are a known fake-desk channel. The trusted number lives on your card, your letter, your own paperwork.' },
    ],
  },
  {
    id: 'financial',
    title: 'Banking and financial safety',
    level: 'Intermediate',
    description: 'Protect payment credentials, account access and the money itself — including the clever routes scammers now insist on.',
    lessons: [
      {
        title: 'Protect your OTP',
        minutes: 4,
        read: [
          'A one-time code is a door with your name on it. Whoever holds the full number can become you for the next few minutes — sign in, move money, change your phone number. That is why NO company will ever ask for it, and why the phrase “to secure your account” in a caller’s mouth is the sound of a door being picked.',
          'The modern scripts do not steal codes silently; they RENAME the code. “That’s the hacker’s request — read it to me to cancel it.” “Confirm this OTP for the refund.” “Two digits only, just to cross-check.” The renaming is trickery with our best intentions: help, caution, half-measures. A code is a whole thing, like a door; there is no safe half of a key.',
          'Your habits: codes are never spoken, typed to strangers, photographed or forwarded. They arrive because SOMEONE is trying to log in — which means the moment a code appears uninvited, the answer is not “share” or “block and ignore” but “log in myself, through my own app, and see what is being asked”.',
        ],
        points: [
          'Bank, telco, police, MOM, CPF — none of them will ever ask you to read a code aloud.',
          'Half a code is still a code. Two “check” digits feed the guesser.',
          'A code you didn’t request = someone else requesting. Check YOUR side, then report.',
        ],
        try: { label: 'Practise: the six digits that weren’t yours', to: '/play?s=sim-swap-code' },
      },
      {
        title: 'Bank impersonation',
        minutes: 4,
        read: [
          'Banks call customers — but not to warn of their own theft. The pattern that never appears in real banking: a stranger tells you money is about to be stolen, and the cure is to move it, act now, with them, in secret, to a “safe/safeguard account”. Every piece is backwards, and the backwards pieces ARE the tell. Real banks freeze; real police arrive by post through lawyers; real agencies don’t run investigations on WhatsApp.',
          'The same impersonation wears other uniforms: “supplier” invoices with a NEW bank account number (verify via the number you saved, not the letter), “HR” messages about refunds or bonuses through unknown links, “customs” holding parcels until duty is paid by transfer.',
          'In each case the test is identical: any change of payment details, any request to move money, any secrecy clause — the old number, the other family member, your own app, a calmer tomorrow.',
        ],
        points: [
          '“Move it so it’s safe” is the safe-account lie: the safe account is theirs.',
          'Supplier/HR/invoice changes get verified by the number ALREADY on file.',
          'Banks can lock a card in minutes; nobody can un-send cleared cash.',
        ],
        try: { label: 'Practise: the payment-detail swap', to: '/play?s=refund-overpay' },
      },
      {
        title: 'Your own card and app',
        minutes: 3,
        read: [
          'The strongest scam-defense is a habit that makes the official side familiar: log into your bank app yourself, weekly, for boring reasons. Then a real alert — inside the app, calm, with the number YOU recognise — feels like home, while a frantic SMS “bank” notice feels like costume. Scammers cannot forge the calm.',
          'Learn your own controls: lock/unlock the card inside the app in two taps; set limits for online spending and transfers; turn on transaction alerts; know where the “report fraud” button lives before you need it. Put the number from the back of your card somewhere physical too — a note in the cheque book, our fridge card — because panic with a search-bar is how you meet the FAKE helpline instead.',
          'And let the app do a little more for you: schedule a standing delay on new payee transfers if your bank offers it, keeping one deliberate pause between a strange request and a finished action.',
        ],
        points: [
          'Weekly boring logins make real alerts obvious.',
          'Card lock, limits and alerts: switch them on today, while calm.',
          'The trusted number is the printed one on the card. Search results are rented.',
        ],
        try: { label: 'Practise: the genuine in-app alert', to: '/play?s=genuine-bank-push' },
      },
      {
        title: 'Payment routes that should worry you',
        minutes: 4,
        read: [
          'Follow the ROUTE, not the story. Real institutions have normal doors for money: a biller, a card on the merchant’s own site, a bank transfer to a name you chose yourself. Scams need doors without handles, so they push the unusual: gift cards whose numbers you read out, cash to a “courier”, a crypto kiosk in a mall, an agent’s account in someone else’s name, payment through a marketplace chat only.',
          'Each odd route exists for one purpose: irreversibility and anonymity. That is all “20% discount if you pay in cards” really means — “I want the version of payment that no one can trace or stop, gran.”',
          'So the shortest phrase in this module works in every story: how will you pay — and why can’t it go the normal way? The pause-and-question is worth more than any amount.',
        ],
        points: [
          'Gift cards, kiosks, cash-couriers, “agent accounts” = cash out of the system that could still protect you.',
          'No fine, refund, fee, tax or helper in Singapore runs on gift cards.',
          'A payment made to please a person rather than settle a bill is a red flag.',
        ],
        try: { label: 'Practise: the gift-card errand', to: '/play?s=gift-cards' },
      },
      {
        title: 'Pause before transferring',
        minutes: 3,
        read: [
          'Even with perfect knowledge, a large or out-of-pattern transfer deserves its own brake: the ten-minute rule. New payee? Sleep, eat, ask one person, or simply let the app’s cooling-off do its work. Bigger than usual? Same. First-time move after a “warning” call? Definitely — the request arrived hot, and heat is the enemy here.',
          'Money that leaves under pressure goes out wearing the scam’s signature: too fast, to a stranger, secret from everyone who could have checked. Slow money is safe money; slow enough, even a “yes” returns to “no”.',
          'This habit also protects you when the request is genuine — the invoice that really is real, the helper that really needs the fee — because a real amount survives a real wait. Only fakes cannot afford tomorrow.',
        ],
        points: [
          'New payee, big amount, or unusual shape = deliberate ten-minute-plus gap.',
          'Tell someone before big, not after.',
          'Real needs survive delays; only pressure dies overnight.',
        ],
        try: { label: 'Practise: the anxious buyer', to: '/play?s=anxious-buyer' },
      },
    ],
    summary: {
      lead: 'This module moved the guard to the money itself: codes are doors, real banks never ask you to move a thing, strange payment routes are chosen on purpose, and a transferred-then-regretted is the only irreversible. Calm is checkable in the app you already know.',
      rules: [
        'Never say, send, show or “half-share” a one-time passcode (OTP) or verification code.',
        '“Move it to safety” = the theft pretending to be the fire brigade.',
        'Odd payment route (cards, kiosk, courier, agent) = answer no before hearing the rest.',
        'New payee + big money + hurry = separate them by sleep.',
        'Your own card’s printed number and your own app are the only bank doors.',
      ],
    },
    cheat: {
      intro: 'Money rules of thumb: routes, codes and the pause before payment.',
      groups: [
        { h: 'One-time passcodes (OTP)', items: ['A one-time passcode (OTP) or verification code is a key — nobody legitimate ever asks you to share one: not a “bank”, telco, police, ministry or refund desk.', '“Just two digits / the last four” is still sharing your code.', 'A code that arrives uninvited means someone else is trying to enter: check your own app; the login attempt will show.'] },
        { h: 'Payment routes', items: ['Gift cards/kiosk/cash courier/agent = irreversible by design.', 'Ask: why can’t this go through the normal biller?', 'New bank details on an invoice = call the OLD number on file.'] },
        { h: 'Impersonation tells', items: ['They know your money AND say move it', 'Safe/safeguard account', 'Keep it from the family “for your privacy”', 'Official badge on a WhatsApp line'] },
        { h: 'Before any big yes', items: ['10-minute rule: sleep/ask/let the transfer wait', 'Tell someone first', 'Real banks lock cards; nobody can un-send out — so slow down first.'] },
      ],
    },
    practise: [
      { label: 'Play the money scenarios', to: '/play' },
      { label: 'Check a payment request', to: '/check' },
      { label: 'Set the family plan', to: '/family' },
    ],
    quiz: [
      { q: 'A WhatsApp group shows daily profit screenshots from a “mentor.” Who is celebrating?', opts: ['Real community members', 'Many “members” are the same operation applauding itself', 'Platform support', 'Your already-invested relatives'], a: 1, why: 'The applause is scripted. The 2026 reports name it: borrowed famous names, fake mentors, manufactured witnesses.' },
      { q: 'An “exchange” will process your withdrawal once you pay a 2% release tax. This is:', opts: ['Standard finance', 'The advance-fee engine: money that must pay to be released is money that never arrives', 'Fair processing', 'Normal tax law'], a: 1, why: 'Real returns need no ransom. A fee demanded before a payout is the product; the “investment” was the bait.' },
      { q: '“Guaranteed 6% monthly” is impossible because:', opts: ['Gold is heavy', 'No honest market guarantees returns, let alone triple the world’s best investors', 'Taxes eat 2%', 'Months are short'], a: 1, why: 'Guarantee + superior rate = costume. Check the firm against the regulator’s alert list — one lookup ends the pitch.' },
      { q: 'A “recovery lawyer” finds you after your loss and can retrieve the money for a deposit. Truth:', opts: ['Victims recover privately all the time', 'Nothing recovers through strangers who found you; bank/police only — and never for a fee', 'Recovery always takes 3%', 'Deposits are refundable'], a: 1, why: 'Recovery scams run on victim lists. The calm answer is always your own bank and police, first and un-brokered.' },
    ],
  },
  {
    id: 'ai',
    title: 'AI and digital identity',
    level: 'Intermediate',
    description: 'Cloned voices, borrowed faces and hijacked logins — what the new technology changes, and what it stubbornly does not.',
    lessons: [
      {
        title: 'When a voice sounds real',
        minutes: 4,
        read: [
          'A convincing copy of a voice is now built from seconds: the birthday video, the group-chat note, the voicemail your grandchild left last month. So the sound being “exactly him” is no longer evidence. Treat a voice on the phone as what it always was — a performance you can request to re-stage somewhere else.',
          'What cloning cannot yet do is wear your phone book. Your real son will answer the saved number; your real niece hates late calls; your mother nags back. Every “emergency” story in the world survives one ordinary callback — except the ones that were never happening.',
          'The request pattern matters more than the voice: the plea to keep it from someone else, tonight, through a new channel, with money attached — the same four notes as every scam, now wearing a loved one’s sound.',
        ],
        points: [
          'Familiar voice ≠ familiar person. Sound is a costume.',
          'Callback to the saved number is the whole test, and it takes a minute.',
          'Family verification phrase: agreed calmly, used once, worth a thousand “ma, it’s me”s.',
        ],
        try: { label: 'Practise: the late-night voice note', to: '/play?s=voice-note' },
      },
      {
        title: 'Faces you can borrow',
        minutes: 3,
        read: [
          'Live video can now be a mask: a real-time face filter trained on family footage, sometimes frozen frames with a moving mouth. “It’s clearly him on video” is not clearly him; a few seconds of public footage is enough. The tells are usually in the edges — frozen smiles, odd blinks, a blur that follows the head like a bad wig — by one simple fact: the call came from a device or number that isn’t theirs.',
          'You can “test” the mask but do not manage your savings inside the experiment: the goal is not to outsmart them on their call; it is to end the call and be boring: close it, ring their number, wake someone, then decide.',
          'The reassuring half of the story: an AI that can wear a face cannot wear Tuesday. It cannot make you miss the pattern — urgency, secrecy and money — that was the scam before any of this technology existed.',
        ],
        points: [
          'A video face with no callback path proves nothing.',
          'Real relatives can wait for verification; the mask cannot.',
          'Ask the “emergency” to survive this sentence: “I’ll ring you on your own phone in two minutes.”',
        ],
        try: { label: 'Practise: the video call “from my son”', to: '/play?s=deepfake-video' },
      },
      {
        title: 'Verify identity independently',
        minutes: 3,
        read: [
          'The 2026 version of “know your customer” is a personal rule: identity is never granted by the channel that contacted you. On a call, the caller cannot verify itself; on chat, a photo cannot; even a “live” face is a file. The channels that CAN verify are those that predate the message: a saved number, your own logged app, a person who can be tapped on the shoulder.',
          'So do not collect proof from the prosecution. Ask for the conversation to arrive through a normal route: emails from the domain already used, an office you can drive to, a colleague’s name you already know. Scammers hate detours because every detour exits their set.',
          'And for the questions they answer too well — your name, your car plate, your son’s school, the hamster’s name — remember: all of it was already public or already in a chat. Information proves research, not identity.',
        ],
        points: [
          'Only doors older than the message can be trusted.',
          'Personal details in a caller’s mouth = data, not credentials.',
          '“Prove it at my end” beats every in-chat test.',
        ],
        try: { label: 'Practise: is it really them?', to: '/play?s=government-call' },
      },
      {
        title: 'Your accounts are the house',
        minutes: 4,
        read: [
          'Your identity now lives in a few logins: the email that resets everything else, the bank, the national app, the telco number. One unlocked account is a room; a chain you forgot is the whole house. Passwords only have to be unique where it is easy to guess them about you — and old reuse is why “no message needed, they just logged in” happens.',
          'Build the boring scaffolding once: a password manager (or our paper password book, kept in the drawer nobody visits) that holds long, different sentences per site; turn the second login factor on everywhere it exists, preferring the app over SMS when your bank offers the choice; and set a real PIN with your telco so “swap my SIM” needs you physically present.',
          'One habit closes most holes: never log into anything through a link or number that arrived to you. Open the door you installed, and whatever was waiting will look wrong — because an official login page inside someone else’s link is the costume of all costumes.',
        ],
        points: [
          'Unique passwords for mail, bank, Singpass — everything else gets copies.',
          'Two-factor on; app-based over SMS where you can choose.',
          'A telco PIN on your number guards the OTP itself.',
          'Logins only through doors you installed, never links that find you.',
        ],
        try: { label: 'Practise: the email account trap', to: '/play?s=email-account' },
      },
      {
        title: 'Build a family check-in plan',
        minutes: 3,
        read: [
          'Scams feed on isolation between the message and the money — “don’t tell Pa”, “it’s just between us”, “call from a quiet room”. A family plan removes that food at the source: a written page that says who checks whom, and how, BEFORE any ring.',
          'Yours needs only four lines, and `/card` prints them pretty: a verification phrase nobody texts; each member’s saved-number list; the rule “money requests get a callback, always”; and one person, anyone, to wake up. Rehearse it at a real dinner as a joke: “Ethan, what’s our phrase?” — a phrase the household can say out loud on a bad night.',
          'The plan is not about being feared; it is about the boring call that ends every emergency before it begins. And if the check exposes a scam already in progress, the plan has its last line too: bank first, together.',
        ],
        points: [
          'One printed page on the fridge > a thousand good intentions.',
          'The phrase is checked, never typed: don’t text secrets.',
          'Rehearse while happy, so it is not your first time when scared.',
          '“We always check” turns blame into procedure.',
        ],
        try: { label: 'Print the fridge card', to: '/card' },
      },
      {
        title: 'The face on camera is not the person',
        minutes: 3,
        read: [
          'In 2026 the ask became physical: hold your NRIC beside your face, blink slowly, turn your head — a “compliance officer” on video, unlocking an account that was never frozen. What is collected is a liveness video of your face with your ID: the exact material used to beat the face-checks of other apps, elsewhere, later, in your name.',
          'The one sentence that dismounts it: nothing you legitimately own needs re-proving to a stranger who called first. Your bank has your face on file; your government log-in already knows you; neither schedules surprise video audits at breakfast.',
          'If you have already recorded the blink: act that day, not that week — bank from the number on your card, freeze credit where the counsellor explains, report to police. Synthetic-identity cases move quietly for months; speed is the only loud defence.',
        ],
        points: [
          'A face-and-ID video requested by a stranger is harvesting, never verifying.',
          'Real account issues live inside the app you opened yourself.',
          'If you did it: bank, police, and a family member — in that order, same day.',
        ],
        try: { label: 'Practise: the video that wants your face', to: '/play?s=id-selfie' },
      },
      {
        title: 'Your log-in is your name',
        minutes: 3,
        read: [
          'A 2026 advisory from police and GovTech describes job offers whose application ends in a request for your Singpass — a screenshot, a “verification”, an authorisation of MyInfo to “activate payroll”. What is being hired is your identity: phone lines, accounts, payouts and loans, made inside your name.',
          'The inversion is the tell: a real employer checks your work and pays you; the fake one needs the key to government services before week zero. No legitimate process borrows a national log-in — that credential is the door to your entire paper person.',
          'The same shape runs through the old favourites: the “bank desk” needing an OTP, the “court” needing MyInfo, the officer needing your calm compliance while the two hours tick. A stranger’s hurry makes the rules; your rules make it stop: type it yourself, ring it back, hang up on anything that races you.',
        ],
        points: [
          'Log-ins are not information — they are the front door to your records.',
          'Anyone who needs your Singpass before hiring you has already told you their plan.',
          'If shared: change it, end all sessions, report the same day — shame is the scam’s second key.',
        ],
        try: { label: 'Practise: the job that needs your log-in', to: '/play?s=singpass-job' },
      },
      {
        title: 'Detained relatives and the two-hour window',
        minutes: 3,
        read: [
          'The phone rings with your child crying about some mess at a checkpoint, and an “officer” who needs a deposit, fast, and no one else who knows. Police describe this as an impersonation wave with new AI voices: nothing was seized except your capacity to think sideways, for two hours, at a fee. (Immigration’s own line: officials never call families to arrange money; the detainee keeps their own phone.)',
          'The mechanism is isolation, not technology: the request not to tell anyone is the scam announcing itself. A real emergency is survivable by a family on the phone together; the fake one dissolves precisely there.',
          'The defence is a single loop you can practise in the room today: hang up, ring their saved number, and if there is genuine danger, ring the police you find. A detained person in the story cannot be the one doing the explaining.',
        ],
        points: [
          'No authority holds someone from their own family while asking the family for fees.',
          'The saved number is the fingerprint scanner of kinship.',
          'Break the secrecy and the whole file falls over; it was paper anyway.',
        ],
        try: { label: 'Practise: the officer and the detained son', to: '/play?s=ica-detained' },
      },
    ],
    summary: {
      lead: 'This module’s verdict on the frightening new world: fake voices and faces change the disguise, not the demand. Identity is proven through doors that existed before the message, accounts are the real house, and a rehearsed family plan beats any deepfake.',
      rules: [
        'A familiar voice/video is a costume, never a credential. Callback ends it.',
        'Only channels older than the message can prove it.',
        'Passwords unique, 2FA on, telco PIN set — boring infrastructure.',
        'Logins only through doors YOU installed.',
        'Family phrase + saved numbers + money-callback rule, printed on the fridge.',
      ],
    },
    cheat: {
      intro: 'AI tricks on one page: what the mask can’t fake, and the keys worth guarding.',
      groups: [
        { h: 'Deepfake reality check', items: ['Voice + face can now be grown from seconds of family video.', 'The mask can’t wear your phone book: callback to the saved number.', 'Urgency + secrecy + money = same old scam, new disguise.'] },
        { h: 'Identity doors that count', items: ['Saved numbers, logged-in apps, people you can see.', 'Data they “know about you” proves research, not identity.', 'Never verify inside their own chat or call.'] },
        { h: 'Account house rules', items: ['Mail, bank, Singpass: unique + long + kept safely (manager or paper book).', '2FA everywhere; app over SMS when choice exists.', 'Telco PIN stops SIM-swap at the counter.', 'Only your own app/URL; message-links = stranger doors.'] },
        { h: 'Family plan (4 lines)', items: ['Our phrase (spoken, never texted).', 'Who is verified on which saved number.', 'Money requests → callback. Always.', 'Wakable person for any “tonight”.'] },
      ],
    },
    practise: [
      { label: 'Run the AI pair in the Room', to: '/play?s=deepfake-video' },
      { label: 'Read: is it really them?', to: '/library' },
      { label: 'Set up the family plan', to: '/family' },
    ],
    quiz: [
      { q: 'Your granddaughter calls, crying about an accident. Even when the voice is convincing, you should:', opts: ['Believe her instantly', 'Hang up and ring her saved number — voices now clone from seconds of video', 'Ask her private questions', 'Send help, then verify'], a: 1, why: 'A familiar voice is a costume, not proof. Callback ends the attack; the family word makes the callback quick and kind.' },
      { q: 'A video “officer” asks you to hold up your NRIC and blink at the camera. They are collecting:', opts: ['Your face and documents to beat identity checks elsewhere, in your name', 'A routine police selfie', 'Proof of address', 'Nothing — it is standard'], a: 0, why: 'Liveness footage + NRIC is synthetic-identity raw material. No institution verifies you this way on a call it started itself.' },
      { q: 'A familiar celebrity in a video ad recommends a trading platform. The face proves:', opts: ['The endorsement is real', 'Nothing — likeness is borrowed or AI-made; judge the money route, not the recognisable face', 'The firm is licensed', 'Ads are checked'], a: 1, why: 'Famous faces are the most stolen property online. A platform reachable only via the ad is already telling you what it is.' },
      { q: 'You suspect a caller is AI-cloned. Best move:', opts: ['Argue until the voice slips', 'End the call and verify — the defence is your own channel, not out-earning the machine', 'Ask them technical questions', 'Record it and send it back'], a: 1, why: 'Listener detection hovers near chance. Verification — time, callback, the saved number — does what ears cannot.' },
    ],
  },
  {
    id: 'shopping',
    title: 'Online shopping safety',
    level: 'Beginner',
    description: 'Shop more safely across marketplaces, delivery messages and QR codes — where ordinary buying meets ordinary conning.',
    lessons: [
      {
        title: 'Marketplace warning signs',
        minutes: 4,
        read: [
          'Marketplace scams split in two: the fake SELLER (a price that cannot exist, stock photos, a brand-new account, pressure because “three buyers are waiting”) and the fake BUYER (who “paid” through a link the seller must open, a shipping agent to hire, or an overpayment to refund). Same machinery on both sides: the deal lures, the platform-exit collects.',
          'The single clearest tell in buying: movement OFF the app. “Message me on WhatsApp for the real price.” “Pay through this secure link outside the platform.” “I’ve sent an agent to your door.” Marketplaces keep records because disputes live there; scams leave because evidence chokes them. The one place a deal feels safer leaving is where it feels safer staying — the app’s own checkout, with payment inside it.',
          'For sellers: a buyer’s “receipt” is an image. Your money exists when it is in YOUR account, not when their screenshot says so.',
        ],
        points: [
          'Too cheap + waiting queue + new account = costume shop.',
          'No off-app payment, no “secure” link outside checkout, no mystery collection agents.',
          'Paid means visible in my bank, not their screenshot.',
          'Meet, pay and collect in person for big-ticket second-hand items — cash on the counter of a public place.',
        ],
        try: { label: 'Practise: the anxious buyer', to: '/play?s=anxious-buyer' },
      },
      {
        title: 'Unexpected delivery links',
        minutes: 3,
        read: [
          'Redelivery fees, customs “holds”, “address incomplete”, unpaid toll-like charges for parcels: the text arrives on the day thousands also have parcels, which is the whole trick — you do remember ordering something. Fee amounts are small on purpose; the small fee is a card-harvesting form, not the destination.',
          'Check by going to the shipping company, not through the message: open the app you have used before, find the tracking number if there really is one, or ring the published line. Real delivery problems survive looking; fake ones only tolerate tapping.',
          'The same shape arrives for other everyday bills — telco “final notice”, utility “disconnection”, parking “summons”. Every one of them gets identical treatment: your door, your app; never their form.',
        ],
        points: [
          'A parcel you didn’t track yourself is a parcel you shouldn’t pay for.',
          'Small fee = card-details bait; S$3 is enough to steal a whole wallet.',
          'Track from the courier’s own app or official site only.',
          'Bank/government SMS payment links: not sent by them. Ever.',
        ],
        try: { label: 'Practise: the parcel text', to: '/play?s=parcel' },
      },
      {
        title: 'QR-code caution',
        minutes: 3,
        read: [
          'A QR code is a web address you cannot read before trusting. That is why the tricks are physical: a sticker pasted over a genuine carpark payment code, a “fine” notice taped to a gate, a menu code redirected to a look-alike shop. The scanner is polite; it never warns you, because to the phone the trap and the truth are both just text.',
          'Cover rules for real ones: at parking machines, meters and official noticepoints, pay via the app you already have OR check the printed instructions on the machine itself; the sticker should never be the ONLY way. Anywhere else (flyers, “refunds”, “prize scans”), the code is an unverified stranger: the same “don’t click” rule applies, in picture form.',
          'If a sticker looks layered, wrong-font or hand-printed where the rest is professional, it is a private patch, not a government one — and reporting it protects the next ten scanners.',
        ],
        points: [
          'Scan only codes you chose, on machines you chose.',
          'Sticker-over- QR test: look for edges, bubble, newer than the plate.',
          'The payment page should never ask for more than the amount.',
          'Report suspect codes to the operator, plus ScamShield.',
        ],
        try: { label: 'Practise: the QR-code scam', to: '/play?s=qr-code' },
      },
      {
        title: 'Refund and overpayment tricks',
        minutes: 3,
        read: [
          '“Your order failed — I’ll pay again and refund you the old one.” “The system paid S$1,600 instead of S$600; please return the extra, here’s my agent.” Warm customer-service voices, correct order numbers (harvested from breaches), and a small accounting “mistake” — the overpayment is real money from a stolen card, and the “return” makes you move laundered funds. Keep the goods, keep the money, and the story evaporates.',
          'The only refund that can be trusted arrives without contact: it appears in your statement, or the store’s official app already knows about it. Anything that must be talked through on a call, or “returned” before investigation, is the shape of the trap.',
          'Sellers get the mirror version too: fake payment emails and “platform verification” links sent to you BY the buyer.',
        ],
        points: [
          'Refunds arrive silently in accounts; refund emergencies phone you.',
          'Never “top” the overpayment — let the bank sort the money trail.',
          'An order number being correct means nothing (databases leak).',
        ],
        try: { label: 'Practise: the overpayment call', to: '/play?s=refund-overpay' },
      },
      {
        title: 'Safer-by-default buying',
        minutes: 3,
        read: [
          'Rather than remembering every trick, set the rails so the ordinary path is the safe one: buy through the official app or a typed-in website; pay by card (chargebacks and lower limits) rather than transfers; keep delivery addresses on your own account, never in messages; and keep one dedicated card or e-wallet limit for online spending so a leak is a puddle, not a flood.',
          'Confirmations: the test of a transaction is its life inside YOUR accounts — your bank, your marketplace orders page, the shop’s own account area. Emails can be grown in ten minutes at no cost.',
          'And leave traces kindly: a suspected seller reported in-app helps strangers three days ahead of you.',
        ],
        points: [
          'Official app or typed URL → not link-land.',
          'Card over transfer wherever possible — disputes need paper.',
          'Dedicated low-limit online payment method.',
          'Receipt = in my bank AND in your accounts; an emailed image counts as noise.',
        ],
        try: { label: 'Practise: the flat reservation', to: '/play?s=flat-reservation' },
      },
    ],
    summary: {
      lead: 'This module’s trade: shopping is normal business, so the tells are procedural. Deals that leave the platform, charges through strange doors and “refunds” that phone you each violate how money normally behaves. Set the rails and stay on them.',
      rules: [
        'Stay inside the platform until the box is in your hands.',
        'Delivery/bill troubles: check in the company’s OWN app, never the message form.',
        'QR: only codes on machines/services you chose, paid via methods you installed.',
        'Real refunds are boring; refund emergencies are fake.',
        'Cards beat transfers; limits contain losses.',
      ],
    },
    cheat: {
      intro: 'Shop safe: four rails for every deal.',
      groups: [
        { h: 'Marketplace', items: ['New account + cheap + “others waiting” = walk.', 'No WhatsApp-only deals, no off-app payment links.', '“Paid” = money in MY bank, not their screenshot.'] },
        { h: 'Deliveries & bills', items: ['Don’t tap the text — open the courier/utility app yourself.', 'Small “fee” pages harvest the whole card.', 'Govs & banks don’t take payments via SMS links.'] },
        { h: 'QR codes', items: ['Sticker over code? Edges, bubble, fonts.', 'Pay via the machine’s printed route or your own app.', 'Report layered stickers to the operator.'] },
        { h: 'Refunds & overpay', items: ['Refunds appear, they don’t phone.', 'Returned overpayment = money mule with a bow.', 'Your side of the accounts is the only receipt.'] },
      ],
    },
    practise: [
      { label: 'Play the shopping pair', to: '/play?s=qr-code' },
      { label: 'Check a real “delivery” text', to: '/check' },
    ],
    quiz: [
      { q: 'A marketplace “buyer” has already paid you and sends a link so you can confirm it. You are:', opts: ['The seller being phished — receiving money is never a click task', 'About to earn protection fees', 'Inside buyer protection', 'Just a little rushed'], a: 0, why: 'Payment is arrival, not assignment. Any “verify to receive” link is collection pointed the other way.' },
      { q: 'A parcel SMS asks for a S$0.50 redelivery fee. The genuine route to a parcel is:', opts: ['Tap once; 50 cents is harmless', 'Your own courier app or the shop’s order page — never the text’s fee page', 'Reply STOP', 'Call the number in the text'], a: 1, why: 'Redelivery lives inside the app that owns the parcel. The small fee is a card-capture; replying only marks you live.' },
      { q: 'A QR code sticker stuck over a carpark payment code should earn:', opts: ['A quick scan', 'A question to staff in person — and not scanning', 'A screenshot', 'A photo of your plate'], a: 1, why: 'QR hides the address until it is too late. Over-stuck codes are the original quishing move.' },
      { q: 'A seller offers “secure off-platform payment, deposit first, ship next month.” Off-platform means:', opts: ['Safer', 'Protection switched off, by request — that is the whole plan', 'Better prices', 'Fine if the chat is kind'], a: 1, why: 'In-app checkout is the escrow. Every reason given to leave it is the reason protection dies.' },
    ],
  },
  {
    id: 'response',
    title: 'What to do after a scam',
    level: 'All levels',
    description: 'Fast, practical, no-blame steps if money or information have gone at risk — and how to end the second scam that preys on the first.',
    lessons: [
      {
        title: 'Contact your bank',
        minutes: 4,
        read: [
          'Minutes matter more than pride. First call: your bank, from the back of the card — freeze the card, stop pending transfers, mark the movement. They have heard every story and will never like the call less than you hate making it. Say the words early: “I was tricked/pressured into…”. That sentence is all that stands between “emergency” and “procedure”.',
          'Bring the whole, ugly detail: times, numbers, app names, exactly what you gave. Banks move faster with full truth and can trace codes you thought were dust; an embarrassed summary costs an hour.',
          'One habit for the aftermath: write it down NOW — one note with the phone numbers used, accounts touched, and what was said — because the next two calls will ask the same questions.',
        ],
        points: [
          'Bank first, family later is backwards: call someone in the same five minutes as backup.',
          'Every word you fear saying, they have heard today.',
          'Note: numbers, times, amounts, what was shared.',
        ],
        try: { label: 'See the help page with numbers to dial', to: '/help' },
      },
      {
        title: 'Secure affected accounts',
        minutes: 4,
        read: [
          'Treat it like a spill. If an app was installed at their direction: off the network (flight mode), then off — and assume anything typed while it watched may be exposed. If a verification code was shared, your bank AND the service that sent the code (telco, email, national app) both need your call, in that order.',
          'Passwords: change from a device you trust — one you did NOT hand over — starting with the email that resets everything else, then bank, then the rest. Sign out all other sessions (most accounts have the button). Turn on the second factor anywhere it is new.',
          'If identity was involved (ID number, photos of documents), add a report to the police e-service. It may feel symbolic — it is not: that number is how later crimes stop being your crime.',
        ],
        points: [
          'Installed-app → offline, uninstall, change passwords from elsewhere.',
          'Email password first; the rest are its guests.',
          'Sign out everywhere, 2FA on, telco PIN set.',
          'Shared a verification code? Call your bank AND the company that sent it — both, today.',
        ],
        try: { label: 'Practise the “what got taken” logic', to: '/play?s=two-step' },
      },
      {
        title: 'Report and preserve evidence',
        minutes: 3,
        read: [
          'Screenshots, links, numbers, receipts: keep them, even what you’re sorry exists. Delete comes LAST: reports and trace requests need what made them. ScamShield/Police (1799 / online report) and the bank each want the small facts: channel, time, amounts, who/number.',
          'Reporting isn’t only personal healing: the number you reported is the number the next victim’s phone gets a chance to block; the QR sticker you photograph ends its week.',
          'You may be asked back. Answers live in your one note — which is also why you should keep the notes past the week — until bank, police and any insurance close their files.',
        ],
        points: [
          'Keep → report → then delete. Never delete first.',
          'Report the number too; strangers inherit your inbox “help”.',
          'Your single note saves every future conversation.',
        ],
        try: { label: 'Open the report & block steps', to: '/report' },
      },
      {
        title: 'Tell someone (shame is the second theft)',
        minutes: 3,
        read: [
          'The scam’s final product is silence: “I can’t tell anyone.” After a real loss, the most effective act is therefore a phone call to an ordinary person — daughter, spouse, friend, whoever will say the sentence you can’t say yet: “It happens; this is not the year you were foolish; this is the scam industry at work.”',
          'Scam lines are industrial, not personal; the police and banks log them all day. And if anyone in your house has been fooled (including if you have), the family plan gets one upgrade this week: say out loud, at dinner, what actually happened, ending with “if this comes to you, hang up and tell me.”',
          'You are allowed to take a moment. It was the whole site’s name, and after something real it is also the permission to grieve a little after money, and to ask for help.',
        ],
        points: [
          'One tell > one year of carrying.',
          'The people who love you are not keeping score of the trick.',
          'Family script after: what happened → “hang up, tell someone, call the bank”.',
        ],
        try: { label: 'Read the story: The message that waited', to: '/library' },
      },
      {
        title: 'Recovery offers are the second trap',
        minutes: 3,
        read: [
          'Within weeks of a public scam, “lawyers”, “ethical hackers” and “retrieval agents” get in touch. They may already know the amount; victim lists circulate, comment sections confess. They cannot get money back, and will explain why S$400 in “filing fees” unlocks it.',
          'The only doors that can act are the ones the site already gave: your bank, police, and the agencies. Every one of them refuses to charge a fee for helping you, and none of them DM first.',
          'The rule for a year: anyone who contacts YOU about your scammed money = hang up, and mention them in the existing report. Especially the kind ones who found you.',
        ],
        points: [
          'Nobody recovers money for a fee. A recovery fee is a scam.',
          'They found you → proof of their method, not their access.',
          'Only bank + police + agencies, dialled by you.',
        ],
        try: { label: 'Practise: the recovery call', to: '/play?s=recovery-call' },
      },
    ],
    summary: {
      lead: 'This module’s order of operations: bank, accounts, evidence, humans, then a hard wall against “help” that phones you. Every second scam depends on the shame the first one leaves behind — which is exactly why the last lesson was a phone call to someone who loves you.',
      rules: [
        'Bank first — minutes, not pride. Card number on your own phone card.',
        'Contain like a spill: offline, uninstall, passwords from a trusted device, email first.',
        'Screenshot everything, report everything, delete nothing yet.',
        'One shame conversation today saves next week.',
        'Only banks and police act on money — and their fee is zero.',
      ],
    },
    cheat: {
      intro: 'After a scam: the first hour, the first week, the traps after.',
      groups: [
        { h: 'First hour', items: ['Bank call from the number on your card.', 'If installed app: flight mode → uninstall → passwords elsewhere.', 'Tell a human in the same hour.', 'Write the note: times, numbers, amounts.'] },
        { h: 'First week', items: ['Police/ScamShield report — use your note.', 'Change email first, then bank; sign out everywhere.', 'Telco PIN + 2FA on.', 'Keep all proofs.'] },
        { h: 'After that', items: ['Expect second-wave offers to “recover”. Answer: hang up, report.', 'Families: share what happened, script included, to inoculate.', 'You didn’t fail a test; the test was a market operation.'] },
      ],
    },
    practise: [
      { label: 'Help page — numbers to dial now', to: '/help' },
      { label: 'Report, block & delete steps', to: '/report' },
      { label: 'Read: if you think you have been scammed', to: '/library' },
    ],
    quiz: [
      { q: 'Money has just left your account to a scammer. First action:', opts: ['Complaint tomorrow', 'Call your bank now — on the number printed on your card — before anything else', 'Post online first', 'Delete the evidence'], a: 1, why: 'Freeze and recall are minutes, not days. Evidence follows; shame must not steer the clock.' },
      { q: 'You shared an OTP during a call. Best summary of the situation:', opts: ['Nothing happened', 'Treat it as a door left open: bank on your own number, watch transfers, report the same day', 'Only that app knows', 'Send another code to test'], a: 1, why: 'An OTP alone may not finish the crime — the safe rule is to act as if it nearly did, today.' },
      { q: 'Before deleting a scam message, the order we teach is:', opts: ['Report → screenshot → block → delete', 'Screenshot → report → block → delete', 'Block → delete → forget', 'Delete → screenshot → grieve'], a: 1, why: 'Proof first, always; reports need screenshots. Block ends the channel; delete closes the door only after it is all recorded.' },
      { q: 'A relative confesses a scam loss, drowning in shame. Most useful first words:', opts: ['“How could you?”', '“You are safe now. What did they touch? Let’s ring the bank together.”', '“I told you so.”', '“Never speak of it again.”'], a: 1, why: 'Blame delays confessions until nothing can be frozen. Calm plus a dial tone is the rescue, and the lesson.' },
    ],
  },
]
export const scenarios = [
  {id:'family-urgent',title:'A family member needs money',category:'Impersonation',level:'Beginner',message:'Dad, I lost my phone. This is my temporary number. I need $1,800 urgently. Please transfer it now.',choices:[{label:'Call the family member on their original number',safe:true,why:'You verified through a trusted, previously known channel.'},{label:'Transfer immediately because it sounds urgent',safe:false,why:'Urgency and a new number are warning signs. Never let pressure replace verification.'},{label:'Ask them to send a photo of their ID',safe:false,why:'Images and documents can be copied or manipulated. Verify independently.'}],lesson:'A new number plus an urgent request for money deserves independent verification.'},
  {id:'parcel-link',title:'A parcel delivery problem',category:'Delivery',level:'Beginner',message:'Your parcel is on hold. Pay a small redelivery fee using this link within 2 hours.',choices:[{label:'Open the courier app or website independently',safe:true,why:'You avoid the message link and check through a trusted route.'},{label:'Pay the small fee quickly',safe:false,why:'A small fee can be used to collect card details or other information.'},{label:'Reply with your address and card details',safe:false,why:'Do not send sensitive information in response to an unsolicited message.'}],lesson:'Check delivery status through the courier’s official app or website, not an unexpected link.'},
  {id:'bank-call',title:'A caller claiming to be your bank',category:'Banking',level:'Intermediate',message:'We detected suspicious activity. Read me the one-time code so I can secure your account.',choices:[{label:'End the call and contact the bank using its official number',safe:true,why:'A one-time code should not be disclosed to an unsolicited caller.'},{label:'Read the code because they know your name',safe:false,why:'Personal details do not prove the caller is genuine.'},{label:'Ask them to send a link instead',safe:false,why:'A link from the same unverified caller does not establish trust.'}],lesson:'Never disclose passwords or one-time codes. Contact your bank independently.'},
  {id:'job-offer',title:'A job offer that asks for a deposit',category:'Employment',level:'Intermediate',message:'Congratulations. You are selected for a remote role. Pay a refundable onboarding deposit today to activate your account.',choices:[{label:'Stop and verify the employer through independently found channels',safe:true,why:'A request for an upfront payment is a serious warning sign.'},{label:'Pay because the deposit is refundable',safe:false,why:'A promise of a refund does not make the request legitimate.'},{label:'Send identity documents first',safe:false,why:'Do not expose identity documents before verifying the organisation and need.'}],lesson:'Be cautious of job offers requiring upfront payments or sensitive information.'},
  {id:'voice-clone',title:'A familiar voice asks for help',category:'AI impersonation',level:'Advanced',message:'You receive a voice note that sounds like a relative asking you to urgently send money and keep it secret.',choices:[{label:'Call them back using a known number and verify with another family member',safe:true,why:'A voice can be imitated. Independent verification is stronger.'},{label:'Trust the voice because it sounds familiar',safe:false,why:'Voice alone is not reliable proof of identity.'},{label:'Send the money but ask them to confirm later',safe:false,why:'Once sent, money may be difficult to recover.'}],lesson:'Agree on a family verification routine and do not rely on voice alone.'},
  {id:'investment',title:'An investment with guaranteed returns',category:'Investment',level:'Advanced',message:'A private group promises guaranteed high returns if you transfer funds today. Members share screenshots of profits.',choices:[{label:'Pause and check the company and representative with official sources',safe:true,why:'Independent verification and scepticism about guaranteed returns reduce risk.'},{label:'Join quickly before the opportunity closes',safe:false,why:'Scarcity pressure is a common manipulation tactic.'},{label:'Trust the screenshots and testimonials',safe:false,why:'Screenshots and testimonials can be fabricated.'}],lesson:'No investment return is guaranteed. Check licensing and claims independently.'},
  {id:'cctv-app',title:'A camera “alert” asks you to install an app',category:'Malware',level:'Advanced',message:'The CCTV outside your block recorded damage to your car. Install this app to view the footage and claim a refund.',choices:[{label:'View footage only through the official app store you already use, or ask the managing agent directly',safe:true,why:'Apps promised by a message are the payload, not the proof.'},{label:'Install it — you want to see the video',safe:false,why:'Malware apps steal the one-time codes your bank trusts, silently and from inside the phone.'},{label:'Reply asking them to email the footage instead',safe:false,why:'Replying confirms your number is live and monitored; the app is always the real goal.'}],lesson:'Never install software a stranger asked for. Cameras do not need your phone to work.'},
  {id:'wrong-credit',title:'Money arrives by “mistake” and must be returned elsewhere',category:'Money mule',level:'Advanced',message:'An S$800 credit appears, then an apologetic caller: please refund it to a second account — the first is under audit.',choices:[{label:'Call your own bank and let them route the correction',safe:true,why:'Money that arrives wrongly leaves the same way it came, handled by the bank — never via a phone-in account.'},{label:'Refund the second account quickly to be fair',safe:false,why:'You would move stolen money through your clean account, becoming a mule in someone else’s chain.'},{label:'Keep it — it landed in your account honestly',safe:false,why:'Mistaken credits reverse; keeping them builds a dispute you did not choose.'}],lesson:'A refund that must follow a different route than it arrived is not a refund.'}
]
export type Achievement = { id: string; title: string; description: string; icon: string; goal: number; metric: 'attempts' | 'safeChoices' | 'streak' | 'gameDistinct' | 'lessons' | 'courses' | 'dailyDays' | 'roundsPlayed' | 'roundsBest' }
export const achievements: Achievement[] = [
  {id:'first-step',title:'First Pause',description:'Complete your first practice scenario.',icon:'🌱',goal:1,metric:'attempts'},
  {id:'five-scenarios',title:'Scam Spotter',description:'Complete five practice scenarios.',icon:'🔎',goal:5,metric:'attempts'},
  {id:'all-safe',title:'Verification Habit',description:'Choose a safer action in three scenarios.',icon:'🛡️',goal:3,metric:'safeChoices'},
  {id:'learning',title:'Curious Learner',description:'Complete a learning pathway.',icon:'📚',goal:1,metric:'courses'},
  {id:'steady-hand',title:'Steady Hand',description:'Five safer choices in a row, anywhere on the site.',icon:'🖐️',goal:5,metric:'streak'},
  {id:'room-explorer',title:'Room Explorer',description:'Try eight different scenes in the 3D Pause Room.',icon:'🚪',goal:8,metric:'gameDistinct'},
  {id:'student',title:'Halfway Scholar',description:'Finish six academy lessons.',icon:'🎓',goal:6,metric:'lessons'},
  {id:'daily-three',title:'Three-Day Habit',description:'Finish a Pause Room scenario on three different days.',icon:'📅',goal:3,metric:'dailyDays'},
  {id:'daily-seven',title:'Week of Pauses',description:'Finish a Pause Room scenario on seven separate days.',icon:'🗓️',goal:7,metric:'dailyDays'},
  {id:'round-regular',title:'Quick Draw, Calm Face',description:'Finish three Scam-or-Safe rapid rounds.',icon:'⚡',goal:3,metric:'roundsPlayed'},
  {id:'rapid-reflex',title:'Sharp Eye',description:'Score 9 out of 10 in a rapid round.',icon:'🦉',goal:9,metric:'roundsBest'},
  {id:'room-steward',title:'Room Steward',description:'Try 34 different scenes in the 3D Pause Room.',icon:'🗝️',goal:34,metric:'gameDistinct'},
]
