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

A small 3D simulation built with **React Three Fiber** (three.js for React). A message arrives on the phone, landline or laptop in a living room, and the player chooses what to do. The five lights on the wall show how far the scam gets (Hook → Cash out), a "savings jar" drains when the player is fooled, and every scenario ends with a plain explanation and a link to the matching book chapter. All money is pretend.

- **Scenarios are data.** Each file in `content/scenarios/*.json` is one scenario (16 are included, 4 of them genuine messages and one a two-turn conversation). Add a file, get a scenario. The format is in `content/scenarios/README.md`.
- **The room is code, not downloads.** It is drawn from simple shapes, so there are no model files and the game is about 250 KB gzipped. It loads only when someone opens `/play`.
- **Accessible by design.** All text is real HTML, not drawn in 3D. Every action has a normal button, so the 3D room is optional. There is a Text-only mode, a Low graphics mode, reduced-motion support, and an automatic text fallback if WebGL isn't available.
- **Code:** `src/game/` (scene, store, types) and `src/pages/Play.tsx`. Progress is kept in the player's own browser only.

## Report, block and delete (`/report`)

Steps for text, email, chat apps, phone calls, social media and websites/QR codes. The wording lives in `src/lib/cleanup.ts` and is reused by the message checker and the game. Phone and app menus change, so check it now and then.

`/card` makes a printable fridge card with trusted contacts. Books, stories and the report steps have a **Read aloud** button.

## Customise

- **Wording, author, help numbers:** `src/site.config.ts`. The help numbers are Singapore's (ScamShield 1799, Police 1800-255-0000, 999). Change them for another country.
- **Colours and type:** the tokens at the top of `src/index.css`. Fonts are Atkinson Hyperlegible Next (made for low vision) and Literata.
- **Pages:** `src/pages/`. Components in `src/components/`, with shadcn/ui primitives in `src/components/ui/`. Add more with `npx shadcn@latest add <component>`; `components.json` is already set up.

## Built for older readers

Text-size buttons (3 steps), a high-contrast mode, large touch targets, visible keyboard focus, skip link, reduced-motion support, captions for video, descriptive alt text, and no tracking. Reading position and display choices are stored only in the visitor's own browser.

## How it works

`scripts/build-content.mjs` scans `content/`, converts Word files to HTML (mammoth), renders PDF pages to WebP (pdftoppm + sharp), makes video posters (ffmpeg), copies the originals for download, and writes `src/generated/library.json`, which the React app reads. Generated files (`public/media`, `src/generated`) are git-ignored and rebuilt on every deploy. Routing uses hash URLs (`#/…`) so deep links work on GitHub Pages without server rules.

## Good to know

- Seed content: the book, 7 comics, video and handout you supplied, plus two short stories lifted from the book's text (`content/stories/`). Delete them if you don't want them.
- "The Fridge Drawing That Stopped a Scam" was supplied in two versions; both are included.
- PDF pages are shown as images, so their text can't be selected or read by a screen reader. For accessibility, consider also adding text (a `.md` story or a `.docx`) for important comics.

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
