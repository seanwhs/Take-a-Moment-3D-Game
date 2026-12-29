/**
 * Cheat-sheet builder for the Safety Academy.
 * One function turns a pathway's summary + cheat data into a single
 * self-contained HTML file: huge print, no external anything. The reader
 * can save it, open it offline, and press Print (it hides its own buttons
 * and fits one tall sheet). Nothing is uploaded; it is built on the device.
 */
import { siteConfig } from '@/site.config'
import type { Pathway } from '@/modules/data'
import { cheatPdfBlob } from './cheatpdf'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const li = (items: string[]) => `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`

export function cheatSheetHtml(p: Pathway): string {
  const helplines = siteConfig.helplines
    .map((h) => `<li><strong>${esc(h.name)}:</strong> ${h.tel ? `<a href="tel:${h.tel}">${esc(h.number)}</a>` : '—'} <span>${esc(h.note)}</span></li>`)
    .join('')
  const groups = p.cheat.groups.map((g) => `<section><h3>${esc(g.h)}</h3>${li(g.items)}</section>`).join('')
  const rules = p.summary.rules.map((r) => `<li>${esc(r)}</li>`).join('')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(p.title)} — cheat sheet · ${esc(siteConfig.name)}</title>
<style>
  :root { --ink: #17242e; --go: #13734a; --stop: #b3301f; --pause: #8a6414; --soft: #f2ede4; --line: #c9d4dd; }
  * { box-sizing: border-box; }
  body { font-family: "Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif; color: var(--ink); margin: 0; background: #fff; font-size: 19px; line-height: 1.55; }
  main { max-width: 52rem; margin: 0 auto; padding: 2.2rem 1.4rem 3rem; }
  header { border-bottom: 4px solid var(--ink); padding-bottom: .9rem; margin-bottom: 1.4rem; }
  .kicker { text-transform: uppercase; letter-spacing: .08em; font-weight: 700; color: var(--go); font-size: .95rem; }
  h1 { font-size: 2rem; margin: .2rem 0 .3rem; line-height: 1.2; }
  .sub { font-weight: 600; color: #41525f; }
  .grid { display: grid; gap: 1.1rem; grid-template-columns: repeat(auto-fit, minmax(21rem, 1fr)); }
  section { border: 2.5px solid var(--line); border-radius: 14px; padding: 1rem 1.2rem; break-inside: avoid; }
  h3 { margin: 0 0 .5rem; font-size: 1.2rem; color: var(--stop); }
  li { margin: .35rem 0; }
  .rules { border-color: var(--go); background: #eef7f1; }
  .rules h3 { color: var(--go); }
  .help { border-color: var(--pause); background: #fbf3dd; }
  .help h3 { color: var(--pause); }
  .help span { display: block; font-size: .9rem; color: #41525f; }
  .words { display: flex; gap: .7rem; flex-wrap: wrap; margin-top: 1.2rem; }
  .words b { border: 3px solid var(--ink); border-radius: 999px; padding: .35rem .95rem; font-size: 1.05rem; }
  .words b.stop { border-color: var(--stop); color: var(--stop); }
  .words b.pause { border-color: var(--pause); color: var(--pause); }
  .words b.go { border-color: var(--go); color: var(--go); }
  .bar { display: flex; gap: .8rem; flex-wrap: wrap; margin: 0 0 1.4rem; }
  button { font: inherit; font-weight: 700; padding: .6rem 1.1rem; border-radius: 10px; border: 2.5px solid var(--ink); background: var(--soft); cursor: pointer; }
  a.btn { color: inherit; text-decoration: none; }
  footer { margin-top: 1.6rem; font-size: .9rem; color: #41525f; border-top: 2px solid var(--line); padding-top: .8rem; }
  @media print {
    .bar { display: none; }
    body { font-size: 12.5px; }
    main { max-width: none; padding: 0; }
    section { page-break-inside: avoid; }
  }
</style>
</head>
<body>
<main>
  <div class="bar no-print">
    <button onclick="window.print()">Print this sheet (or save as PDF)</button>
    <button onclick="window.close()" class="ghost">Close this tab</button>
  </div>
  <header>
    <p class="kicker">${esc(siteConfig.name)} · Safety Academy cheat sheet</p>
    <h1>${esc(p.title)}</h1>
    <p class="sub">${esc(p.cheat.intro)}</p>
    <div class="words" aria-label="The three rules"><b class="stop">Don’t give.</b><b class="pause">Don’t click.</b><b class="go">Verify.</b></div>
  </header>
  <div class="grid">${groups}</div>
  <section class="rules" style="margin-top:1.1rem"><h3>This module, in ${p.summary.rules.length} rules</h3><ul>${rules}</ul></section>
  <section class="help" style="margin-top:1.1rem"><h3>Who to ring</h3><ul>${helplines}</ul></section>
  <footer>${esc(siteConfig.name)} — ${esc(siteConfig.tagline)}. Numbers and steps can change; check the official sites. Built to stick on the fridge, not to be perfect on screen. All content is yours to print for your family.</footer>
</main>
</body>
</html>`
}

/** Save the cheat sheet as a real PDF file (vector text, A4, prints true to size). */
export function downloadCheatSheet(p: Pathway) {
  const blob = cheatPdfBlob(p)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${siteConfig.name.toLowerCase().replace(/\s+/g, '-')}-${p.id}-cheatsheet.pdf`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

/** Open the sheet in a new tab for immediate reading / printing. */
export function openCheatSheet(p: Pathway): boolean {
  const blob = new Blob([cheatSheetHtml(p)], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const win = window.open(url, '_blank', 'noopener')
  if (!win) return false
  setTimeout(() => URL.revokeObjectURL(url), 120000)
  return true
}
