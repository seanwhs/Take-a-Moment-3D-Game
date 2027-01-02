# Changelog

Plain-language log of what changed in this repository. Newest first.

## 2.10.0 — It works with no bars: offline, the Anatomy Lab, and the first hour (January 2027)

Research this round: the police advisory of 18 Jun 2026 on **malware-enabled government-impersonation
scams targeting senior citizens on Android** (sideloaded “agency” apps that forward SMS codes),
the CNY-season family messages about fake digital angbao/payout links, and the standing
January–March refund/closure wave that term starts each year.

1. **Two more rooms — 75 → 77:** *the official app not in the store* (a payout call that routes
   past the Play Store; chain into the code-reading visit) and *the angbao that wants opening*
   (festival double-payout phishing, chained into the hijacked-account echo). Both wired to
   guides, seasons, radar-adjacent glossary entries, and the checker’s vocabulary.
2. **Truly offline.** A small, honest, dependency-free service worker (`public/sw.js`) caches
   the shell forever, the hashed build assets forever, and every page this device has opened —
   network-first so it stays fresh when bars exist, shell-fallback so the whole site still
   opens with none. A new `/offline` page states exactly what is kept, in bytes, with an
   on/off switch and one button that returns the device to zero. The header now carries a quiet
   “Offline — still works” chip when the bars vanish. (Hospital wards, lifts, villages, buses,
   the 2 a.m. worry: the guide should not need a signal to be there.)
3. **The Anatomy Lab (`/anatomy`).** Six messages — drawn from the rooms themselves — can now be
   *taken apart* rather than answered: every fragment tagged as the move it performs (mask,
   feeling, clock, ask, tell), each reveal carrying its own written note, scored per message,
   progress kept on the device. This is the reading skill beneath all the site’s rules: once a
   person can point at the ask inside a paragraph of kindness, the kindness stops working alone.
   The scenario schema grew an optional `parts` array (annotated for parcel, bank-adjacent
   voucher, tax-bill, lucky-number, official-app, cny-hair-hee); the test suite validates that
   fragments reconstruct each message exactly, in order — no drift allowed between the lab and
   the room.
4. **The first hour, planned.** A guided six-room walk through The Pause Room, ordered the way
   lessons build: the parcel, a deliberate *genuine* message beside it, the OTP call, the
   authority call, the first escalating chain (wall lights climbing live), and a calm Sunday-
   dinner closer; each stop carries a before-intention and an after-lesson note. Progress in the
   menu quietly says N/6 kept.
5. **The suite keeps its teeth:** 3,681 assertions (was 3,473), now including anatomy-schema
   reconstruction, tour-room existence, and static checks on the service worker (versioned
   cache, same-origin-only, production registration, clean claim).

## 2.9.0 — Habits that last: the scam year, the revive clock, and 75 rooms (January 2027)

Research this round: the Nov-2025 sentencing of the fake-PayNow-screenshot diner
(~S$9,000, nearly two years) and the 30 Dec 2026 coffee-stall repeat attempt (the wig visit),
draw-weekend 4D-prize SMS waves, term-season tuition “closure refunds”, and the year-end
“holiday fraud risk” advisories noting that payout seasons are predictable copies-of-copies.
The theme: a defence learned once decays — so this wave is about durability, not volume.

1. **Four more rooms — 71 → 75** (13 genuine): *the payment that never landed* — a customer’s
   perfect PayNow screenshot at an elder-hawker’s stall (the defence: the credit lives in YOUR
   app, and courts now agree, with jail for the picture); its positive twin *the beep that is
   yours* (a real credit push, with the rule written as muscle memory); *the number that
   matched* — 4D draw-prize advance-fee SMS (chain: the S$30 becomes an escalator); and the
   term-season *closure refund* portal for a tuition centre that really closed (chain into
   the court-fee encore).
2. **The scam year.** The Pause Room’s radar section gains a 12-month calendar strip: each
   season named with its weather (payout months attract payout fakes; gifting months, gift
   fakes; closures bring refund forms) and wired to the exact rooms that practise it. This
   month carries a “live now” mark — the site now knows what time of year it is for scammers.
3. **A spaced-repetition engine.** A new pure module scores every dictionary topic by its
   real age in your own history — warm ≤ 14 days, settling ≤ 45, fading ≤ 90, due-to-revive
   beyond — and a risky last answer ages it a grade faster. My Progress gains a *Memory care*
   panel: your fading tricks as chips, each linked to its dictionary page.
4. **The Revive round.** One button (in the room and from Memory care) builds a round only
   from the fading topics’ rooms, padded with genuine ones so the reflex stays two-sided.
   `#/play?revive=1` deep-links it. The spacing effect, applied to the shelf itself.
5. **Wallet cards, cut from the fridge sheet.** The `/card` print now includes two 88 mm
   dashed-cut cards — front: the three rules and “money in my account is money I can see”;
   back: the numbers (yours where filled, 1799/1800-255-0000/999 otherwise) with its scissors,
   because a purse is where the decision actually happens.
6. **Tests catch themselves being useful:** the new revive unit checks **found a live bug**
   (a day/ms mix-up that aged every topic 1,000×) — the first regression this suite has
   refused to ship; plus guide-mapping notes, 5 new flag links, two fresh checker detectors,
   three radar lines, and a test floor at 74 rooms. `npm test`: **3,473 assertions**, green.

## 2.8.0 — Four languages, a certificate, and January’s costumes (January 2027)

Research this round: PDPC’s announcement that organisations cease NRIC authentication
**by 31 December 2026** with stepped-up enforcement from 1 January 2027 (and its warning
about scammers impersonating *its own* officers), IRAS’s 23 Dec 2026 advisory on fake
**“revised Notice of Assessment” bill emails**, the June-2026 aircon/home-services pressure
reports, and the police brief’s own commitment to **vernacular outreach for seniors** —
which this site now actually ships.

1. **`/languages` — the defence in four tongues.** A printable, one-page card in English,
   华文, Bahasa Melayu and தமிழ்: the three rules, the “put the phone down and breathe”
   paragraph, and the numbers (1799, police hotline, 999, card-back) — the first feature
   built for the household where Grandmother reads the fridge, not the website. Each card
   prints alone; each has a read-aloud button (device voice); English stays the
   writing-of-record with an honest “the official page is right, the poster is not” line
   and a review-needed note on every translation.
2. **Academy module check: retrieval practice + certificates.** Every one of the six
   pathways now ends with a short quiz (24 questions banked, all keyed to the module’s own
   lessons, every wrong tap answered with a *why* line). Passing marks the module and
   produces a **printable Certificate of a Habit Kept** — name optional, date automatic,
   prints alone with one button. Recall, not rereading, is what the ageing-brain research
   actually supports; the site now practises what it preaches.
3. **The whole shelf, at a glance.** My Progress gains a coverage heat map: 71 tiles —
   green/amber/red by your latest answer, dotted-edge tiles for the genuine rooms — each
   one a door back into that exact room.
4. **Four more rooms — 67 → 71** (12 genuine now): the NRIC **re-registration scam** born
   the same week the real rule took effect (chain, plus PDPC-officer impersonation), the
   IRAS **“revised bill”** fearscam (refund-phishing’s ugly twin — money *out*), the aircon
   “block service day” doorstep pressure, and a deliberate positive control: the genuine
   gov.sg notice about the same NRIC law, which asks for nothing at all — the pair hangs
   the tell on the wall: *real rule-changes never hand you a form.*
5. **The dictionary, checker and radar absorb the wave**: new entry *Rule-change costume*;
   the NRIC/attachment/doorstep flags route to their names; two new checker detectors
   (compliance-ask, doorstep-service); the radar line grows to 17 patterns, season-stamped
   “PDPC, IRAS, ICA, January 2027”.
6. **The tests keep pace**: 3,258 assertions, now including *quiz sanity* (answer indexes
   inside their option lists, three-plus questions each) and *language-card coverage*
   (all four tongues present, the three real numbers kept verbatim in every card).

## 2.7.0 — The year turns: identity, detention calls, and 67 rooms (January 2027)

Research this round: the SPF/GovTech joint advisory on job scams abusing **Singpass/MyInfo**
(15 May 2026), ICA’s June-2026 warnings on **fake-officer video calls and detained-kin**
 schemes, and the CPF Board × police joint advisory of 11 Dec 2026 on **CPF-withdrawal** frauds
 (the renunciation variant; one victim lost S$410,000) beside the genuine December
 senior top-up that explicitly needs *no application* — the pair that teaches the difference.

1. **Six more rooms — 61 → 67.** The “compliance” video demanding a blink-and-turn NRIC selfie
   (harvesting the face that beats tomorrow’s face-checks), the job whose onboarding is a
   Singpass hand-over (chain), the detained-child panic call with its two-hour deposit,
   the “release your CPF early” renunciation filing, the ride-app “fare adjustment” text from
   the late-2026 transport-impersonation wave — and the calm counterweight, `cpf-true-topup`:
   a genuine gov.sg payout that asks for precisely nothing, played beside its fakes.
2. **The conversation is now a conversation.** Chain scenarios render as a live call thread —
   your move on the right, their next line arriving on the left after a real-feeling typing
   beat (“the caller is typing…”, skipped under reduced motion). A branching scam finally
   *looks* like the phone call it is, and Read-aloud follows the whole thread.
3. **Progress learns your weak doors.** A new *Which tricks are yours now?* panel groups your
   Pause Room first-answers by the dictionary category each room teaches: steady topics in
   green with their score, anything that got through once paired with its exact room and its
   name. (Built first, tested honestly — see 6.)
4. **The dictionary cross-links itself.** Forty entries gained *Often beside this one* rows,
   so a reader searching “OTP” arrives naturally at approval-prompt pressure, credential-
   borrowing and the mule.
5. **The checker, guides and radar follow the shelf**: three new detectors family, ride, and
   detention-call phrasing; six new guide links; the on-surface radar now names twelve live
   patterns, each walking straight into its room.
6. **The test suite bites back.** `npm test` compiles the dictionary-mapping module for real
   (via the bundled esbuild) and now **fails** when any room from the recent waves carries a
   flag that never resolves to a Scam Dictionary entry — it caught four on its first run, all
   fixed. 3,025 assertions guard content, branches, links and bounds; a 65-room floor asserts
   the shelf itself.
7. **Three new Academy lessons** in *AI and digital identity*: the camera that is not the
   person, your log-in as your name, and detained relatives — each ending in the exact room.
   One deeper achievement: **Room Steward** (34 different rooms explored).

## 2.6.0 — Vouchers, invitations, eager buyers and borrowing (January 2027)

Research this round: the People's Association's voucher-link advisory (gov.sg sender, the
`voucher.redeem.gov.sg` prefix — checked 2 Jan 2026), SPF’s 2025–26 advisories on fake
CDC/SG60 voucher schemes that hijack Telegram accounts, the late-2026 wedding-e-invitation
QR wave, SPF’s October 2026 **fake-buyer seller-phishing** advisory (63 cases, ~S$180k), and
2025–26 reporting on fee-charging “debt consultants” around the bankruptcy-avoidance scheme.

1. **Five more scenarios — 56 → 61.** The expiring-voucher blast (a chain that ends in your
   own Telegram messaging your nephew), the gold-leafed **fake wedding e-invite** with its
   QR angbao, the marketplace buyer who “already paid” and needs the *seller* to verify
   (chain), the “National Debt Bureau” charging S$3,500 to stop a court that was never
   coming — and the deliberate twin of the first one: the **genuine gov.sg voucher SMS**,
   so the room teaches what trustworthy looks like, in full detail, not just what to dread.
   The room now holds 10 genuine messages among 61.
2. **Radar grows to nine lines** (voucher blasts, seller-phishing, debt-bureau retainers).
3. **Scam Dictionary +3** — fake government payouts, the too-eager buyer, the debt-rescue fee —
   and the QR dictionary entry now practises the wedding invite. Five new message-checker
   detectors (payout bait, seller verification, debt fees, plus the earlier eight) keep the
   paste-a-text reviewer current; flag→dictionary wiring covers the new shapes.
4. **Back up my progress.** My Progress now exports *everything the site remembers* (the
   learning record plus the whole Pause Room: results, first-time outcomes, rounds, streaks,
   settings, Milo included) as a single readable JSON, and restores it on a new device.
   Still nothing uploaded — the file goes where you download it and nowhere else.
5. **“Next small step” on the progress page** — a one-line nudge that adapts: a first room,
   a rapid round, chasing nine-out-of-ten, the unplayed rooms left, or the checker once the
   shelf is complete. This-week activity counts arrive with it.
6. **The Family page grows its hardest section:** *If it has already happened* — the first
   hour in order (bank, police, evidence, rest), the book chapter and report pages linked
   inline, and the rule the whole page exists for: **no “how could you”**, because blame is
   what makes the next confession arrive too late to freeze anything.
7. **Installable.** A web-app manifest with proper icons now lets the whole site be added to
   a phone or tablet home screen (Add to Home Screen) — one more door for families who keep
   meaning to show Grandma the site later. No service worker, nothing cached cleverly, no
   network calls of any kind.
8. **`npm test` rises to 2,650 content assertions** — schema and chain checks for all 61
   rooms, every guide/chapter/radar/glossary/pattern link resolved, QR flags routed, and a
   floor of sixty scenarios so future pruning needs intent, not accident.

## 2.5.0 — Wave two: late-2026 threats, the family front door, and Milo (January 2027)

Research this round: SPF's malicious-WhatsApp-file advisory (2 Nov 2026) and SMS-stealer
campaign reports, the IRAS/phishing advisories of Jan + Nov 2026, UK/JP deepfake-endorsement
warnings (Sept–Dec 2026), and 2026 renovation-deposit reporting. Same rules as ever — local
only, no dependencies, calm voice.

1. **Seven more scenarios — 49 → 56.** The malicious “CCTV repair” app lure (a chain that
   actually drains codes from the phone), the IRAS refund email with the harvest form, the
   renovation quote that dies without paperwork (chain), the twelve-words “wallet migration”,
   the wrong-transfer that quietly makes you a mule (chain), an AI deepfake of a beloved
   presenter selling a webinar, and — deliberately — *lunch that just arrived*: a genuinely
   ordinary app message with nothing asked, so safety stays recognisable as calm, not fear.
2. **Rapid round, completed properly.** Finishing a round now returns a **round-complete card**:
   score, best in-round streak, and one-click “sit with these again” links for the missed ones.
3. **Three printable one-pagers** in the library: *Setting up a family code word* (the
   voice-clone defence, with the dinner-table ritual), *House rules for the family chat group*
   (four rules + a copy-paste group banner), and 华文版 **家人防骗速查卡 · Family anti-scam
   quick card** — the first vernacular handout, aligned with police outreach to seniors.
4. **The Family page grew a front door:** the three handouts are linked right under the
   verification-phrase box, where families are already sitting together.
5. **Milo can be greeted.** In the room menu, the armchair cat answers a click with a purr and
   a small paper heart; the menu keeps a quiet count — “Milo has been greeted N times” —
   because kindness in a practice room is practice too.
6. **Scam Dictionary + checker learn the new shapes**: entries for the malicious “app” lure,
   recovery-phrase requests and deposit-first renovations; the message checker gains five
   detectors (app-install bait, tax-refund forms, renovation pressure, seed-phrase harvesting,
   celebrity-webinar theatre), all wired to their dictionary pages.
7. **`npm test`** now runs the content build plus a 2,400-assertion integrity suite: schema and
   branching sanity for every scenario, guide/chapter/radar/glossary link checks, loss bounds,
   regex validity, contact essentials. A broken JSON can no longer reach the internet.
8. **Keyboard tips** appear inside the message phase, and the menu's keyboard line covers 1–4,
   H and B for those who prefer not to chase buttons.

## 2.4.0 — The big practice expansion (January 2027)

The room, the dictionary and the checker all grew, aimed squarely at what police flagged
during late 2026, especially for older adults and their families (SPF Mid-Year Scam &
Cybercrime Brief, 26 Aug 2026; FTC/FBI senior-AI-fraud advisories; ScamShield alerts).

1. **Seventeen new scenarios — 32 → 49.** The two biggest 2026 patterns now have a room each:
   **investment learning groups** (fake WhatsApp mentors + applause, the year’s costliest scam)
   and **e-commerce pre-orders** (deposit-then-fees for cards and collectables, the most common
   scam type). Also new: hijacked WhatsApp friends asking for emergency loans, task-and-like
   jobs that take deposits to “unlock” work, insurance-policy pressure calls (three-turn),
   a fake billing pop-up, “safety account” cash collections brought to the doorstep, meter-man
   entry scams, PayNow charity bait in family groups, approval-prompt fatigue (a whole scenario
   of approve/decline), SIM-swap loan bait, one-ring missed-call bait, a free seminar lunch —
   and a **money-mule job** (so the room shows how losses actually move). Plus two *genuine*
   messages — “the message that checks itself” and a refund that needs nothing — to keep
   fear from becoming the reflex.
2. **“Scam or safe” rapid round.** Ten quick judgements — no money, no timer, no shame — built
   from all 49 scenarios (mixing in the genuine ones on purpose), replayable forever, and every
   wrong call is **re-queued** into your next round until it becomes obvious. Rounds you finish are kept
   locally (the last fifty), with your best score always one glance away on the menu. Best
   streaks within a round count toward the site-wide achievements.
3. **Two new achievements** for the round (**Quick Draw, Calm Face** — three of them;
   **Sharp Eye** — a 9/10 round). Progress pages now count rapid rounds.
4. **A “first instincts” breathing pause in the room itself** — the teacup is now clickable:
   tap it any evening and the same 10-second pause that follows a message arrives in your face,
   with its own warm “pour” sound. The tea is always a door back to calm.
5. **On our radar.** The menu tells you plainly which scams police highlighted in mid-2026 and
   *links straight to the room for each* — the 2026 “live” data lives inside the content of the
   site, no network needed.
6. **A new academy lesson for caregivers and families** on AI voice-cloning fraud targeting
   grandparent scams, with the code-word routine, “don’t trust your ears” practice tips and the
   hang-up-and-call-back script. Plus, in the fundamentals module, a fresh plain-language lesson
   summarising **what is happening now** (2026 trends) and what to do about it.
7. **The message checker learned 8 new warning patterns**: task/loot jobs, pre-order/collectable
   deposits, approval prompts, impersonation-style family asks, cash-handover / doorstep, fake
   charity, pre-approved loan bait, and money through your own account. Every pattern points at
   its dictionary entry.
8. **Seven new plain-English Scam Dictionary entries** — pre-order/fake-listing, one-ring call,
   approval-prompt pressure, fake charity appeal, doorstep authority, tech-support pop-up and loan advance-fee — plus the dictionary’s auto-matching of warning flags was rewritten and
   broadened, so more chips like *“Money through your account”* or *“Group pressure”* now link
   straight to their names.
9. **Live in-scene coaching.** The wall now shows its five stages labelled (“Hook … Cash out”)
   when you pick a room; a small wall **calendar** shows today and turns green when the day’s
   pause is kept; fridge notes carry the three rules; the savings jar is labelled; landline,
   phone and laptop announce themselves; and choosing an option that moves the scam
   **advances the wall lights mid-scenario** (a fake escalation, shown honestly), so you watch
   the machine climb while you read.
10. **Medals.** Your Play summary quietly awards a bronze/silver/gold “Pause Room” badge for
    play depth, unprompted calls and a strong rapid round; a new keyboard layer (1–4 pick
    choices, H hint, B a moment) rounds out the room for anyone who prefers hands to mouse.

Everything stays local-first: same no-upload rules, fonts drawn on canvas (no images),
Web Audio–only sounds, and the reduced-motion / text-only escape hatches were extended, not
just re-labelled. Same stack, still no new dependencies.

## 2.3.4 — Scammer motives, where they teach (December 2026)

- The header keeps one short, unchanging reminder (a pause is your superpower) —
  predictable captions beat rotating fear-banners for older readers.
- The scammer’s **aim at each stage** was added to the teaching moments instead:
  “The road this message was on” now shows one italic *Their aim here:* line per
  reached stage, and the five stage chips in the HUD carry the full explanation
  (plus the same text as a hover/touch title).
- Motive copy lives with the mechanics in `src/pages/Play.tsx` (STAGE_INFO).

## 2.3.3 — Clearer words on the three rules (December 2026)

Copy feedback from Sean, applied wherever these sentences appear
(home page rule cards, site config, the fundamentals and banking lessons,
summary rules and every downloadable cheat sheet):

- **Don’t give.** now introduces the term once, plainly: “Never share a
  one-time passcode (OTP) or verification code — or your password or money —
  just because a message asks you to.”
- **Don’t click.** is direct again: “Don’t click links or open attachments, and
  never ring a number the message gives you. Verify using a number or website
  you already trust.”
- Lone “code” wording in self-contained sheets became “verification code”
  (the sheets are read without the lessons, so they must be clear on their own).
- Scam Dictionary entry renamed to *One-time passcode (OTP)*, “one-time code”
  kept as a search alias.

## 2.3.2 — The cheat sheet downloads as a real PDF (December 2026)

- **Download cheat sheet now saves a genuine `.pdf`** — drawn on-device by a
  small dependency-free writer (`src/lib/pdf.ts` + `src/lib/cheatpdf.ts`) using
  the PDF standard base-14 fonts, A4 portrait. Masthead, the three-rule band,
  two-column section cards (never split mid-item), the module-rules box and the
  helpline box. Prints true to size from any viewer.
- Kept *Open & print* (the browser tab) for people who prefer their own print
  dialog. No HTML files are offered for download anymore.
- `qpdf --check`, pdftotext content assertions and coordinate-bound audits pass
  for all six module sheets; no placeholder or stray text can appear.

## 2.3.1 — Lesson buttons you can see (December 2026)

- Each academy lesson row now carries an explicit pill — **Read this lesson / Close lesson /
  Read again** — with a chevron, hover tint, and a one-line “How this module works”
  note under the progress bar. The accordion was there in 2.3; now it is obvious.

## 2.3 — The academy grows lessons (December 2026)

### Safety Academy (`/academy`)

- All 6 pathways rewritten as **29 full lessons** (was 18 untitled checkboxes):
  real reading for an older adult — 2–3 spoken paragraphs plus a “Remember”
  bullet box and one practice link per lesson, in the site’s no-blame voice.
  New territory: payment routes (gift cards/kiosks), if-you-already-answered,
  tell-someone after a scam, safer-by-default buying, borrowed faces & accounts.
- Lessons expand in place (`details` for keyboard & screen readers), are marked
  complete one by one; progress bars both on the card grid and the module page.
  A pathway now only counts as a *course* when every lesson is marked (one-lesson
  completes-course bug fixed). Existing “completed lesson” records carry over —
  the storage key is unchanged (`courseId:title`).
- Every module ends with a **summary**: one recap paragraph + its numbered rules.
- Every module has a **downloadable cheat sheet** (`src/lib/cheatsheets.ts`):
  a self-contained, large-print HTML file built on the device — lesson takeaways,
  the Don’t give / Don’t click / Verify band, the live helplines — plus an
  *Open & print* tab that hides its own buttons on paper. No uploads, no server.

### Also

- Home blurb counts fixed (32 game messages; academy description).

## 2.2 — Fuller rooms, shorter days (December 2026)

No new npm dependencies. Progress stays local-first.

### The Pause Room (`/play`)

- 8 new scenarios (24 → 32): the 11 pm voice-note clone of a son (two turns),
  a locking Windows-warning pop-up on the laptop, a grandchild's gift-card
  errand, a wallet-boosting trading group pushing cash into a crypto kiosk
  (two turns), a bank helpline from the first search result (verification
  itself booby-trapped), an LTA-style unpaid-toll summons text, a fake telco
  after the six-digit code, and — genuine, on purpose — an ordinary Thursday
  WhatsApp from a daughter.
- **Today's pause**: one scenario each calendar day, chosen deterministically
  from the date; finish a room and the day is kept. Day-streak shown in the
  menu and on the summary; `/play?daily` deep-links to it. `?s=<id>` unchanged.
- The room tells the time now: window sky, moon and stars follow the hour on
  each message (2:10 pm is bright, 11:20 pm is dark), the wall clock reads the
  scenario's own minute, the floor lamp warms at dusk, tea steams on the table,
  and an armchair cat's tail flick answers the scam's progress. Reduced-motion,
  text-only and low-graphics are honoured — under them the room simply sits
  quietly at the right hour.
- Two new habit achievements (Three-Day Habit, Week of Pauses) feed off the
  day log, which survives Clear-the-room "Play again". My Progress shows a
  daily-pauses count alongside the 14-day chart.

### Scam Dictionary, checker, guides

- Three new entries: gift-card payment, remote-access "support", fake helpline;
  flag chips for the new words link to them, and every older entry's
  practises-list grew where the new rooms fit.
- The message checker learned screen-share/install language and odd payment
  routes (gift cards, crypto kiosks, cash-send agents), plus new threat wording
  (warrant, summons, compound, road tax). Still ten transparent, local-only
  keyword patterns.
- All eight new scenarios link out to one of the printable fridge guides.

### Under the hood

- `src/game/daily.ts` (date picker + streak), store action `markDaily`,
  `daily` added to site-wide progress and `metricValue` (new `dailyDays`).
- `scripts/build-content.mjs`: `rmrf` retries and never breaks a build over a
  leftover temp directory.

## 2.1 — The Pause Room, fuller (December 2026)

No new npm dependencies. Everything below is data or code added to the existing
React 19 / Vite / Tailwind 4 app. Progress stays local-first.

### The Pause Room (`/play`)

- 8 new scenarios (16 → 24): credential phishing around a national login app,
  robocall utility-shutdown (vishing), advance-fee prize text, payment-detail
  swap impersonating a supplier, a dating-app romance scam, an AI deepfake
  video call from a “family member”, a rental-reservation scam, and a genuine
  in-app card alert so readers practise telling safe messages apart too.
- Two new scenarios carry live two-turn branches (`then:`), joining the
  existing two-step courier→fake-police scene.
- Optional sound: synthesised with the Web Audio API (no audio files) — a
  landline ring, phone buzz, laptop ping, result chimes, a coin sparkle when
  the savings jar drops. One mute button, remembered per device; nothing plays
  before a first tap; respects autoplay rules.
- The 3D room is lived in: armchair and cushion, bookshelf with real book
  colours, floor lamp whose light dims when a scam wins, a wall clock that
  keeps the hour, a cup of tea, plants, skirting board, doorway hint and mat,
  fridge magnets, double-ring rug, window-sill plant. Phones buzz across the
  table, the laptop screen flickers, scam-stage lights cascade instead of
  snapping on, the savings jar pulses on every pretend loss, and the worried
  silhouette fades in/out rather than appearing at full height.
- “Take a moment” is now a 10-second breathing overlay with a counting circle
  (skips animation under reduced-motion; dismissible).
- After every finished scene, “The road this message was on” explains each
  scam stage that was reached — words for the five wall lights.
- Scenario menu gains filters (all / not played / fooled me / by device), a
  gentle first-time note, and per-scenario memory of the previous result.
- Warning-sign chips on results link to Scam Dictionary entries.
- Summary screen gains pause streak + unaided-safe stats and a **Print my
  results** button; a `?s=<scenario-id>` deep link starts one scenario
  directly (linked from the dictionary and home page).

### Scam Dictionary (`/glossary`, new page)

- Twenty-two entries in plain English — phishing, smishing, vishing, spoofing,
  OTP, impersonation, authority play, urgency, advance-fee, safe-account lie,
  romance, investment, payment-detail swap, refund scam, QR/phishing (quishing),
  deepfake, money mule, job/task, secrecy demand, grooming, look-alike domain,
  recovery scam.
- Each entry: what it is, how to spot it, what to do now, plus links to the
  scenarios that practise it and the matching printable guide.
- Search box + first-letter filter; read-aloud friendly blocks. Data lives in
  `src/lib/glossary.ts`.

### Check a message (`/check`)

- Warning patterns moved to `src/lib/patterns.ts` (8 transparent keyword
  patterns) and pasted messages are now **highlighted phrase-by-phrase**, with
  each pattern explained and linked to the dictionary. Still fully on-device.

### Progress and achievements

- Pause Room results mirror into the site-wide `tam-v2-progress` store
  (source `pause-room`, with the scenario title), so My Progress now reflects
  3D play as well as practice mode.
- My Progress rebuilt: safer-choice rate, best-streak line, 14-day practice
  chart (green safer / red revisit), source chips in the history list.
- Three new achievements with progress bars: Room Explorer, Steady Hand, and
  Halfway Scholar; the achievement metric system generalised so more can be
  added by data alone.

### Content

- 2 new stories: *Ten seconds for Uncle Kumar*, *The family phrase*.
- 2 new printable handouts: *Six phrases that end a scam call*,
  *Two minutes a week, scam-proof habits*.
- `content/scenarios/README.md` now documents every convention the seed
  scenarios follow (fractional ordering, genuine-scenario shape, chapter
  linking, flag-to-dictionary matching, voice).

### Housekeeping

- Home-page journey grid now includes The Pause Room and the dictionary.
- Header/footer navigation include the dictionary; the footer links it too.
- README rewritten where 2.1 changed the facts, and this changelog added.

## 2.0 — Take a Moment modules

- Added Practice mode, Safety Academy, Family Safety and My Progress modules
  on top of the original library site; kept the original 3D Pause Room with
  16 scenarios.

## 1.0 — The library site

- Content pipeline (books, comics, videos, stories, handouts), accessible
  readers, message check, report steps, fridge card, Singapore help lines.
- The first Pause Room: 3D scene built from primitives, savings jar, five
  scam-stage lights, text-only + low-graphics fallbacks.
