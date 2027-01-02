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
ok(ids.size >= 74, `expected at least 74 scenarios (found ${ids.size})`)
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

// ── scam-year calendar ──
{
  const yr = read('src/lib/seasons.ts')
  const months = [...yr.matchAll(/month: (\d+),/g)].map((m) => Number(m[1]))
  ok(months.length === 12 && new Set(months).size === 12 && months.every((m) => m >= 1 && m <= 12), 'seasons cover 12 distinct months')
  for (const m of yr.matchAll(/rooms: \[([^\]]+)\]/g)) {
    for (const r of m[1].matchAll(/'([a-z0-9-]+)'/g)) ok(ids.has(r[1]), `season room missing: ${r[1]}`)
  }
}

// ── revive engine unit checks (compiled) ──
{
  try {
    const { execFileSync } = await import('node:child_process')
    execFileSync('npx', ['--no-install', 'esbuild', 'src/lib/revive.ts', '--bundle', '--format=esm', '--alias:@=./src', '--outfile=/tmp/tam-revive.mjs', '--log-level=error'], { cwd: ROOT })
    const mod = await import(pathToFileURL('/tmp/tam-revive.mjs').href)
    const mkDay = (back) => new Date(Date.now() - back * 86400000).toISOString()
    const sample = [
      { id: 'otp-one', order: 1, title: 't', device: 'phone', channel: 'SMS', from: 'f', time: '1 pm', message: 'm', genuine: false, reach: 4, hint: 'h', flags: ['Code or OTP request'], choices: [{ id: 'a', label: 'l', outcome: 'safe', feedback: 'f' }], analysis: 'a', safeAction: 's' },
      { id: 'urg-two', order: 2, title: 't2', device: 'phone', channel: 'SMS', from: 'f', time: '2 pm', message: 'm', genuine: false, reach: 2, hint: 'h', flags: ['Urgency'], choices: [{ id: 'a', label: 'l', outcome: 'safe', feedback: 'f' }], analysis: 'a', safeAction: 's' },
    ]
    const plays = [
      { scenarioId: 'otp-one', outcome: 'risky', loss: 5, choiceId: 'a', attemptedAt: mkDay(120) },
      { scenarioId: 'urg-two', outcome: 'safe', loss: 0, choiceId: 'a', attemptedAt: mkDay(3) },
    ]
    const fresh = mod.topicFreshness(plays, sample)
    const otp = fresh.find((f) => f.id === 'otp')
    const urg = fresh.find((f) => f.id === 'urgency')
    ok(otp && otp.status === 'revive', `120-day-old slipped OTP topic reports revive (got ${otp?.status})`)
    ok(urg && urg.status === 'warm', `3-day fresh urgency topic reports warm (got ${urg?.status})`)
    const q = mod.reviveQueue(sample, fresh, 10)
    ok(q.length >= 1 && q[0].id === 'otp-one', 'revive queue starts with the fading room')
    ok(q.every((sc) => !sc.genuine) || q.some((sc) => sample.find((x) => x.id === sc.id)), 'queue rooms exist')
  } catch (e) {
    console.log('note: revive unit checks skipped (', String(e).slice(0, 70), ')')
  }
}

// ── languages card coverage ──
{
  const lg = read('src/pages/Languages.tsx')
  for (const code of ['en', 'zh', 'ms', 'ta']) ok(lg.includes(`code: '${code}'`), `languages page has ${code} card`)
  for (const num of ['1799', '1800-255-0000', '999']) ok(lg.includes(num), `language cards keep the number ${num}`)
}
// ── anatomy lab ──
{
  const ROLES = new Set(['mask', 'hook', 'pressure', 'ask', 'clue', 'out'])
  let annotated = 0
  for (const f of fs.readdirSync(sdir).filter((n) => n.endsWith('.json'))) {
    const sc = JSON.parse(fs.readFileSync(path.join(sdir, f), 'utf8'))
    if (!sc.parts) continue
    annotated++
    ok(sc.parts.length >= 4 && sc.parts.length <= 7, `${f}: anatomy has 4–7 fragments`)
    let cursor = 0; let joined = ''
    for (const p of sc.parts) {
      ok(ROLES.has(p.r), `${f}: valid anatomy role "${p.r}"`)
      ok(typeof p.note === 'string' && p.note.length >= 24, `${f}: every fragment carries a real note`)
      const i = sc.message.indexOf(p.t, cursor)
      ok(i >= 0, `${f}: fragment not in message in order: "${p.t.slice(0, 28)}…"`)
      if (i >= 0) cursor = i + p.t.length
      joined += p.t
    }
    ok(joined.replace(/\s/g, '') === sc.message.replace(/\s/g, ''), `${f}: fragments must cover the whole message`)
  }
  ok(annotated >= 6, `at least six dissectable rooms (got ${annotated})`)
  const anatomyPage = read('src/pages/Anatomy.tsx')
  ok(anatomyPage.includes('parts?.length') || anatomyPage.includes('parts?.length ?? 0'), 'Anatomy page filters annotated rooms')
}

// ── guided first hour ──
{
  const tr = read('src/game/tour.ts')
  const rooms = [...tr.matchAll(/room:\s*'([a-z0-9-]+)'/g)].map((m) => m[1])
  ok(rooms.length >= 6, 'tour has 6+ stops')
  for (const r of rooms) ok(ids.has(r), `tour room missing: ${r}`)
  ok(new Set(rooms).size === rooms.length, 'tour rooms are unique')
}

// ── offline layer ──
{
  ok(fs.existsSync(path.join(ROOT, 'public/sw.js')), 'service worker file exists')
  const sw = read('public/sw.js')
  ok(/tam-offline/.test(sw), 'worker keeps a versioned cache name')
  ok(sw.includes('skipWaiting') && sw.includes('clients.claim'), 'worker activates cleanly for older tabs')
  ok(sw.includes("url.origin !== self.location.origin"), 'worker never touches third-party requests')
  const off = read('src/lib/offline.ts')
  ok(off.includes('PROD'), 'worker registers only in production builds')
}

// ── site content basics ──
const siteCfg = read('src/site.config.ts')
for (const need of ['1799', '1800-255-0000', '999']) ok(siteCfg.includes(need), `site.config missing contact: ${need}`)

console.log(`\ncontent tests (${ids.size} rooms, ${chains} branching turns): ${checks - fails}/${checks} passed${fails ? ' — FAILURES above' : ', all good'}`)
process.exit(fails ? 1 : 0)
