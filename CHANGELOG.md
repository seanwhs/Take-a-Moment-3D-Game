# Changelog

Plain-language log of what changed in this repository. Newest first.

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
