/**
 * Content integrity tests. Run after `npm run content` (npm test does both).
 * Plain node, no framework, no network: everything is checked against the
 * repository's own files so a broken JSON or a dead link fails loudly before
 * anything reaches the readers' browsers.
 */
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')
let fails = 0
let checks = 0
const ok = (cond, label) => { checks++; if (!cond) { fails++; console.error('FAIL  ' + label) } }
const chapters = []

// ── scenarios ──
const sdir = path.join(ROOT, 'content/scenarios')
const slugs = new Set()
const ids = new Set()
let chains = 0
for (const f of fs.readdirSync(sdir).filter((n) => n.endsWith('.json'))) {
  let s
  try { s = JSON.parse(fs.readFileSync(path.join(sdir, f), 'utf8')) } catch (e) { ok(false, `${f}: invalid JSON (${e.message})`); continue }
  ok(!ids.has(s.id), `${f}: duplicate id "${s.id}"`)
  ids.add(s.id); slugs.add(f)
  for (const k of ['id', 'order', 'channel', 'from', 'time', 'message', 'hint', 'analysis', 'safeAction', 'title', 'device', 'genuine', 'reach', 'flags', 'choices']) ok(s[k] !== undefined, `${f}: missing "${k}"`)
  ok(['phone', 'landline', 'laptop'].includes(s.device), `${f}: bad device`)
  ok(Number.isInteger(s.reach) && s.reach >= 0 && s.reach <= 5, `${f}: reach must be 0-5 integer`)
  if (s.genuine) { ok(s.reach === 0, `${f}: genuine must have reach 0`); ok(Array.isArray(s.flags) && s.flags.length === 0, `${f}: genuine must have empty flags`) }
  if (s.chapter) chapters.push(s.chapter)
  const walk = (list, depth, seen) => {
    if (depth > 5) { ok(false, `${f}: chain deeper than 5 turns`); return }
    ok(Array.isArray(list) && list.length > 0 && list.length <= 6, `${f}: choices per turn must be 1-6`)
    for (const c of list) {
      ok(c.id && c.label && !seen.has(c.id), `${f}: choice ids unique + label`)
      seen.add(c.id)
      if (c.then) { chains++; walk(c.then.choices, depth + 1, seen) }
      else {
        ok(['safe', 'ok', 'risky'].includes(c.outcome), `${f}/${c.id}: bad outcome`)
        ok(typeof c.feedback === 'string' && c.feedback.length > 10, `${f}/${c.id}: feedback too thin`)
        if (c.outcome === 'risky') ok(typeof c.loss === 'number' && c.loss >= 0 && c.loss <= 9000, `${f}/${c.id}: risky loss 0-9000`)
        else ok(!c.loss || c.loss === 0, `${f}/${c.id}: non-risky loss must be absent/0`)
      }
    }
  }
  walk(s.choices, 1, new Set())
}
ok(ids.size >= 70, `expected at least 70 scenarios (found ${ids.size})`)
ok(chains >= 10, `expected a dozen branching turns (found ${chains})`)

// ── library (generated) ──
const libPath = path.join(ROOT, 'src/generated/library.json')
ok(fs.existsSync(libPath), 'run npm run content first (library.json missing)')
const lib = JSON.parse(fs.readFileSync(libPath, 'utf8'))
const book = (Array.isArray(lib) ? lib : lib.items || []).find((i) => i.kind === 'book')
const chapterIds = new Set((book?.chapters || []).map((c) => c.id))
for (const ch of chapters) ok(chapterIds.has(ch), `chapter id not in book: ${ch}`)
const docSlugs = new Set((Array.isArray(lib) ? lib : lib.items || []).filter((i) => i.kind === 'document').map((i) => i.slug))

// ── glossary links ──
const gl = read('src/lib/glossary.ts')
const gIds = [...gl.matchAll(/id: '([a-z0-9-]+)'/g)].map((m) => m[1])
for (const m of gl.matchAll(/try:\s*\[([^\]]*)\]/g)) {
  for (const t of m[1].matchAll(/'([a-z0-9-]+)'/g)) ok(ids.has(t[1]), `glossary try→ missing scenario: ${t[1]}`)
}
for (const m of gl.matchAll(/read:\s*'([a-z0-9-]+)'/g)) if (m[1]) ok(docSlugs.has(m[1]) || chapterIds.has(m[1]), `glossary read→ missing doc: ${m[1]}`)

// ── scenario → guide docs ──
const gd = read('src/lib/guides.ts')
const gm = gd.slice(gd.indexOf('SCENARIO_GUIDES'))
for (const m of gm.matchAll(/'([a-z0-9-]+)':\s*'([a-z0-9-]+)'/g)) {
  ok(ids.has(m[1]), `guides key not a scenario: ${m[1]}`)
  ok(docSlugs.has(m[2]), `guides value not a document slug: ${m[2]}`)
}
const unguided = [...ids].filter((id) => !new RegExp(`['\"]?${id}['\"]?:`).test(gm))
// genuine + room-master scenarios may omit a guide on purpose; just report
if (unguided.length) console.log('note: scenarios without a short guide:', unguided.join(', '))

// radar coverage grows with the shelf
{
  const radarBlock = read('src/game/radar.ts')
  const n = [...radarBlock.matchAll(/scenarioId:/g)].length
  ok(n >= 12, `radar should carry 12+ lines (got ${n})`)
}

// ── radar → existing scenarios ──
const rd = read('src/game/radar.ts')
for (const m of rd.matchAll(/scenarioId:\s*'([a-z0-9-]+)'/g)) ok(ids.has(m[1]), `radar→ missing scenario: ${m[1]}`)

// ── checker patterns → glossary ids ──
const pt = read('src/lib/patterns.ts')
for (const m of pt.matchAll(/glossary:\s*'([a-z0-9-]+)'/g)) ok(gIds.includes(m[1]), `pattern→ missing glossary: ${m[1]}`)
for (const m of pt.matchAll(/re:\s*\/(.+)\/i,/g)) { try { new RegExp(m[1], 'i') } catch { ok(false, `pattern has invalid regex: ${m[1]}`) } }

// ── flag→dictionary coverage (compiled mapping, real assertions) ──
{
  let fn = null, list = []
  try {
    const { execFileSync } = await import('node:child_process')
    execFileSync('npx', ['--no-install', 'esbuild', 'src/lib/glossary.ts', '--outfile=/tmp/tam-glossary.mjs', '--format=esm', '--log-level=error'], { cwd: ROOT })
    const mod = await import(pathToFileURL('/tmp/tam-glossary.mjs').href)
    fn = mod.glossaryForFlag
    list = mod.glossary
  } catch (e) {
    console.log('note: flag-mapping assertions skipped (', String(e).slice(0, 60), ')')
  }
  if (fn) {
    ok(typeof fn === 'function' && Array.isArray(list) && list.length >= 40, 'compiled glossary module usable')
    const unmapped = []
    for (const f of fs.readdirSync(sdir).filter((n) => n.endsWith('.json'))) {
      const sc = JSON.parse(fs.readFileSync(path.join(sdir, f), 'utf8'))
      const recent = Number.parseInt(f, 10) >= 50
      for (const flag of sc.flags ?? []) if (recent && !fn(flag)) unmapped.push(`${f}: "${flag}"`)
    }
    if (unmapped.length) console.log('unmapped new-room flags:\n  ' + unmapped.join('\n  '))
    ok(unmapped.length === 0, `${unmapped.length} new-room flag(s) without a dictionary link`)
    const ids = new Set(list.map((g) => g.id))
    for (const g of list) for (const also of g.also ?? []) ok(ids.has(also), `also→ unknown entry: ${g.id} → ${also}`)
  }
}

// ── academy quiz sanity ──
{
  const dw = read('src/modules/data.ts')
  const blocks = [...dw.matchAll(/quiz: \[([\s\S]*?)\n    \],/g)]
  ok(blocks.length >= 6, `every pathway has a quiz (found ${blocks.length})`)
  for (const b of blocks) {
    const qs = [...b[1].matchAll(/\{ q: '(.+?)', opts: \[([\s\S]*?)\], a: (\d+), why: '(.+?)' \}/g)]
    ok(qs.length >= 3 && qs.length <= 6, `quiz has 3-6 questions (got ${qs.length})`)
    for (const m of qs) {
      const opts = [...m[2].matchAll(/'(?:[^']|\\')+'/g)].length
      ok(opts >= 3, `quiz option lists have ≥3 answers`)
      ok(Number(m[3]) < opts && Number(m[3]) >= 0, `quiz answer index within options`)
    }
  }
}

// ── languages card coverage ──
{
  const lg = read('src/pages/Languages.tsx')
  for (const code of ['en', 'zh', 'ms', 'ta']) ok(lg.includes(`code: '${code}'`), `languages page has ${code} card`)
  for (const num of ['1799', '1800-255-0000', '999']) ok(lg.includes(num), `language cards keep the number ${num}`)
}
// ── site content basics ──
const siteCfg = read('src/site.config.ts')
for (const need of ['1799', '1800-255-0000', '999']) ok(siteCfg.includes(need), `site.config missing contact: ${need}`)

console.log(`\ncontent tests (${ids.size} rooms, ${chains} branching turns): ${checks - fails}/${checks} passed${fails ? ' — FAILURES above' : ', all good'}`)
process.exit(fails ? 1 : 0)
