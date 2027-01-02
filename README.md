# Take a Moment

A calm, large-print website that teaches older adults (and the families who worry about them) how to spot and stop scams. Built with **React 19**, **Tailwind CSS 4** and **shadcn/ui**, and designed to be hosted free on **GitHub Pages**.

**You never edit code to add content.** Put files in the `content/` folder, commit, and the site rebuilds itself.

```
content/
  books/       .docx  .md  .txt  .pdf    → chapter-by-chapter reader
  comics/      .pdf, image folders, .cbz → page-by-page reader (swipe / arrow keys)
  videos/      .mp4 .webm  (or a YouTube link in a .json) → video player
  stories/     .md  .docx  .txt          → story reader
  documents/   .pdf  .docx               → printable handouts
```

## Publish it (one-time setup)

1. Create a new GitHub repository and push this project to the `main` branch.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Open the **Actions** tab. The "Deploy to GitHub Pages" run publishes the site to `https://<your-user>.github.io/<repo>/`.

No base-path configuration is needed; the site works from any URL.

## Add a book, comic, video, story or handout

**In the browser (easiest):** open the repo on github.com → go to the right `content/…` folder → **Add file → Upload files** → commit. A minute or two later the site is updated.

**With git:** copy the file into `content/…`, then `git add . && git commit -m "Add …" && git push`.

Files over ~25 MB can't be uploaded through the browser; use git. GitHub rejects any single file over 100 MB, so compress large videos first (HandBrake works well).

### Titles, descriptions and topics (optional)

Without any extra work, the title comes from the file name (underscores become spaces). To add a description, topics or a custom order, put a `.json` file with the **same name** beside it:

```json
{
  "title": "How One Pause Beats Phone Scams",
  "description": "One or two plain sentences shown on the card.",
  "topics": ["Phone calls", "Impersonation"],
  "author": "Your name",
  "order": 2,
  "featured": true
}
```

- `topics` become filter buttons in the library.
- `order` sorts items (lower first); `featured: true` puts one on the home page's "Start here".
- A same-named `.jpg`/`.png` becomes the cover image. Videos also take a `.vtt`/`.srt` caption file.

### Remove or replace content

Delete or replace the file in `content/`. Pages for deleted files disappear on the next deploy.

## Test it

```bash
npm test   # content build + 2,400 integrity assertions
```

## Run it on your computer

Requirements: Node 20+, plus `poppler-utils` (for PDFs) and `ffmpeg` (for video posters).
macOS: `brew install poppler ffmpeg` · Ubuntu: `sudo apt install poppler-utils ffmpeg`.

```bash
npm install
npm run dev        # builds the content library, then starts http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve dist/ locally
```

`npm run content` rebuilds only the library. Unchanged files are skipped, so it is quick after the first run.

## The game: The Pause Room (`/play`)

A small 3D simulation built with **React Three Fiber** (three.js for React). A message arrives on the phone, landline or laptop in a living room, and the player chooses what to do. Today's pause: one scenario per day, picked from the date itself. A rapid round runs ten snap “scam or safe” judgements and requeues the misses. The wall lights walk the scam's five stages mid-conversation, and the menu shows what police flagged in the 2026 briefs. The five lights on the wall show how far the scam gets (Hook → Cash out), a "savings jar" drains when the player is fooled, and every scenario ends with a plain explanation and a link to the matching book chapter. All money is pretend.

- **Scenarios are data.** Each file in `content/scenarios/*.json` is one scenario (**77** are included as of v2.10: 13 genuine messages that practise “this one is fine”, and twenty-three that branch into a second or third turn — rendered as live call threads — fake transfers, approval-fishing calls, cloned voices, the CCTV app lure, the voucher blast that steals the account, a detained child who is making breakfast, and a CPF filing that only releases your savings). Add a file, get a scenario. The format and conventions are in `content/scenarios/README.md`.
- **The room is code, not downloads.** It is drawn from simple shapes — a furnished living room with a running wall clock, a bookshelf, an armchair, a lamp that dims on a bad call, and a savings jar that jiggles when pretend money leaves, an armchair cat whose tail knows when things go wrong, tea steam, and window light that follows the hour printed on the message — an 11:20 pm voice note arrives in the dark. There are no model files. It loads only when someone opens `/play`.
- **A gentle sound layer (optional).** Every arrival makes its own soft noise (a landline ring, a phone buzz, a laptop ping), and the results have quiet chimes. All of it is synthesised with the Web Audio API — **no audio files**. One button mutes everything, and mute is remembered. Nothing plays before the player's first tap.
- **Teaching is built into the result screen.** After a choice the player sees *"The road this message was on"* — the scam stages it actually reached — and each warning-sign chip that matches a term links into the Scam Dictionary.
- **A ten-second "Take a moment."** The pause button opens a full breathing circle and countdown, so the site's central habit is *practised*, not just described. It respects reduced-motion and can be dismissed early.
- **Today's pause.** Every calendar day the room picks one scenario from the date itself (the same one for everyone that day). Finish one scene in the room and the day counts; a day-streak and two habit achievements reward showing up regularly. It stays on the browser, and “Play again” never wipes it.
- **Filters and a first-time note.** The scenario list can be narrowed to not-yet-played, ones that fooled you, or a single device.
- **Works with no bars.** A dependency-free service worker keeps the whole site readable offline; the `/offline` page shows exactly what is stored and one button erases it. Designed for wards, lifts, villages and 2 a.m.
- **The Anatomy Lab.** Six messages can be taken apart fragment by fragment — mask, feeling, clock, ask, tell — the reading skill beneath the rules.
- **The first hour.** A guided six-room walk, ordered the way the lessons build, with before-and-after notes.
- **Habits with a clock.** The scam-year calendar names each month’s weather, a spaced-repetition engine grades every topic warm→revive, and one button runs a Revive round built from your own fading rooms.
- **Four languages on one fridge card.** `/languages` prints the three rules in English, 华文, Bahasa Melayu and தமிழ் — vernacular outreach, the way the police brief says seniors receive it. The English remains the source of truth; translations invite review.
- **Quizzes and certificates.** Every Academy module ends in a short recall quiz whose pass prints a Certificate of a Habit Kept.
- **Backups and badges.** My Progress exports every record this site keeps as one JSON file and restores it elsewhere; Pause Room medals and an adaptive “next small step” row keep the habit visible.
- **Add to home screen.** The site is installable (web-app manifest) for older phones used through icons rather than URLs.
- **Accessible by design.** All text is real HTML, not drawn in 3D. Every action has a normal button, so the 3D room is optional. There is a Text-only mode, a Low graphics mode, reduced-motion support, and an automatic text fallback if WebGL isn't available. Your results can be printed from the summary. Game progress is kept in the player's own browser only and is mirrored into My Progress.

## Report, block and delete (`/report`)

Steps for text, email, chat apps, phone calls, social media and websites/QR codes. The wording lives in `src/lib/cleanup.ts` and is reused by the message checker and the game. Phone and app menus change, so check it now and then.

`/card` makes a printable fridge card with trusted contacts. Books, stories and the report steps have a **Read aloud** button.

## Scam Dictionary (`/glossary`)

Plain-English names for the tricks — phishing, vishing, OTP, safe-account lies, invoice swaps, deepfakes, money mules — each with *how to spot it*, *what to do*, and links to the scenario that practises it and the short guide that explains it. The message checker and the game both point here, and everything is searchable by letter or word. The list is data in `src/lib/glossary.ts`; add an object, get a page anchor.

## Check a message (`/check`)

Five yes-or-no questions plus an on-device text review. Paste a message and the checker now **highlights the exact phrases** that raise a flag, and links each pattern to its dictionary word. It is a transparent local keyword review — it never uploads anything and never claims a message is safe.

## Customise

- **Wording, author, help numbers:** `src/site.config.ts`. The help numbers are Singapore's (ScamShield 1799, Police 1800-255-0000, 999). Change them for another country.
- **Colours and type:** the tokens at the top of `src/index.css`. Fonts are Atkinson Hyperlegible Next (made for low vision) and Literata.
- **Pages:** `src/pages/`. Components in `src/components/`, with shadcn/ui primitives in `src/components/ui/`. Add more with `npx shadcn@latest add <component>`; `components.json` is already set up.

## Built for older readers

Text-size buttons (3 steps), a high-contrast mode, large touch targets, visible keyboard focus, skip link, reduced-motion support, captions for video, descriptive alt text, and no tracking. Reading position and display choices are stored only in the visitor's own browser.

## How it works

`scripts/build-content.mjs` scans `content/`, converts Word files to HTML (mammoth), renders PDF pages to WebP (pdftoppm + sharp), makes video posters (ffmpeg), copies the originals for download, and writes `src/generated/library.json`, which the React app reads. Generated files (`public/media`, `src/generated`) are git-ignored and rebuilt on every deploy. Routing uses hash URLs (`#/…`) so deep links work on GitHub Pages without server rules.

## Good to know

- Seed content: the book, 7 comics, video and handout you supplied, plus four short stories lifted from the book's world (`content/stories/` — two more were added in 2.1: *Ten seconds for Uncle Kumar* and *The family phrase*). Delete them if you don't want them.
- "The Fridge Drawing That Stopped a Scam" was supplied in two versions; both are included.
- PDF pages are shown as images, so their text can't be selected or read by a screen reader. For accessibility, consider also adding text (a `.md` story or a `.docx`) for important comics.

## What 2.3 adds (this release)

1. **Safety Academy, with lessons you can actually read** (in 2.3.1 every lesson row shows a clear **Read this lesson** pill) — every module now carries full lesson content (18 short titles → **29 written lessons** across 6 modules: signals, what to do, one practice link each). Lessons expand in place, are marked complete individually, and a module only closes when all its lessons are done.
2. **Every module ends with a summary** — a plain recap plus its numbered rules, always readable.
3. **Every module has a downloadable cheat sheet** — built on-device as a single large-print HTML page (no server, no tracking) with the module's rules, the Don't give / Don't click / Verify band and the real helpline numbers. Buttons: *Download* (an offline file for the fridge) and *Open & print*.
4. Home copy and a course-completion fix (marking one lesson no longer completes the whole pathway).

## What 2.2 adds

Still no new dependencies, same local-first rules; 24 → 32 scenarios:

1. **Eight new scenarios** — an AI voice-note clone of a son at 11 pm (branching), a locking screen-warning pop-up, a grandchild "gift-card errand", a WhatsApp trading group steering cash to a crypto kiosk (branching), a bank helpline found through the top search result, an LTA-style toll-summons text, a fake telco chasing the six digits on your phone, and one genuinely ordinary family message so the room still practises calm.
2. **Today's pause** — one date-picked scenario per day, with a day-streak, and two new habit achievements (Three-Day Habit, Week of Pauses). Deep link `/play?daily`.
3. **The room keeps story-time** — window light, moon and a few stars follow the hour printed on each message; the wall clock reads it too; the lamp is brighter at dusk; tea steam rises; an armchair cat's tail flick speeds up when the scam wins.
4. **Three new Scam Dictionary entries** — gift-card payment, remote-access "support", and the fake helpline (verification itself booby-trapped). Scenario chips link to them; every dictionary `try` list now reaches the new rooms.
5. **Message checker, wider eyes** — two new transparent patterns (screen-share / forced software installs; unusual payment routes like gift cards, kiosks and cash-transfer services) and more threat words (warrant, summons, compound). Ten patterns in all.
6. **Guide cross-links** for every new scenario, and a small build-content fix so leftover PDF temp folders can never break a build.

## What 2.1 adds (the previous release)

No new dependencies, no servers, same local-first rules. Everything below is plain data or code in this repo:

1. **Eight new scenarios** (`content/scenarios/`) — now 24 in total: Singpass/phishing, robocall utility threat, advance-fee prize, payment-detail swap, dating-app romance (branching), AI deepfake video call (branching), rental reservation, a genuine in-app bank alert, plus pattern-matched clean-up steps for each. The Pause Room summary now prints.
2. **The Scam Dictionary** (`/glossary`) — twenty-five named tricks in plain words; searchable, letter-filterable, read-aloud friendly, cross-linked from the game's warning chips, the message checker and the home page.
3. **Sound in The Pause Room (optional, synthesised)** — arrival rings/buzzes/pings per device, soft result chimes, a coin sparkle when the jar drops. No audio files, mute remembered, honours autoplay rules.
4. **The room itself is lived-in** — armchair, bookshelf, lamp that dims when a scam wins, running wall clock, tea on the table, plants, skirting boards, animated scam lights, a jar that reacts to losses and a phone that buzzes across the table.
5. **A real “Take a moment.”** — 10-second breathing overlay in the middle of the message.
6. **“The road this message was on”** — after every risky choice the five stages become a written path, not just lights.
7. **Smarter message checker** (`/check`) — highlights the exact matched phrases (`src/lib/patterns.ts`) and names each pattern.
8. **Unified progress** — Pause Room results mirror into `tam-v2-progress`; My Progress gains a 14-day chart, safer-choice rate, best streak, source chips and three new achievements with progress bars (Room Explorer, Steady Hand, Halfway Scholar).
9. **Two new printable handouts and two new stories** in `content/` — the six hang-up phrases, the weekly-habit sheet, and two fiction pieces that carry the family-phrase and hang-up lessons.

## Take a Moment 2.0 modules

This evolution keeps the original React/Vite application, Singapore help resources, content library, accessibility preferences and lazy-loaded 3D Pause Room. It adds six connected experiences:

1. **The Pause Room** — the existing 3D game, plus `/practice`, a lightweight scenario-practice mode with six branching-free decision simulations and feedback.
2. **Scam Checker** — the existing five-question private assessment, plus an on-device text pattern review. The text review is heuristic only; it does not prove a message is genuine or fraudulent.
3. **Safety Academy** — `/academy`, six learning pathways with lesson completion and links into the existing library and game.
4. **Knowledge Library** — the existing `/library` content catalogue remains intact and is linked from the academy.
5. **Family Safety** — `/family`, a local family checklist and printable safety plan. The app deliberately does not ask users to enter or store their actual family verification phrase.
6. **My Progress** — `/progress`, local attempt history, course completion, achievements and JSON export/reset.

### Local-first progress

The new modules store their progress in `localStorage` under `tam-v2-progress`. No account or server is required. The family checklist and learning history remain on the current browser/device. Users can export their progress from My Progress. Clearing browser storage will remove it.

### Run locally

```bash
npm ci
npm run dev
```

### Production build

```bash
npm run build
```

The AI message analysis, OCR, cross-device synchronisation, classroom administration and organisational accounts described in the broader product vision are not included in this client-only release. The message review added to `/check` uses transparent local keyword heuristics and should not be treated as an AI classifier or a security guarantee.
