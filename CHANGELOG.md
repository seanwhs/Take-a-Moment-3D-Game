# Changelog

Plain-language log of what changed in this repository. Newest first.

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
