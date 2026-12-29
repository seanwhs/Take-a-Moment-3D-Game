#!/usr/bin/env node
/**
 * Take a Moment — content pipeline
 *
 * Scans /content for books, comics, videos, documents and stories and turns
 * them into web-ready media plus a single catalogue the React app reads:
 *
 *   content/…                      (what you upload)
 *     ↓  npm run content
 *   public/media/<kind>/<slug>/…   (page images, converted text, posters)
 *   src/generated/library.json     (the catalogue)
 *
 * Nothing in public/media or src/generated is committed — it is rebuilt
 * from /content on every deploy. Unchanged files are skipped locally.
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import mammoth from 'mammoth'
import { marked } from 'marked'
import matter from 'gray-matter'

const SCRIPT_VERSION = '3'
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = path.join(ROOT, 'content')
const MEDIA = path.join(ROOT, 'public', 'media')
const DATA_DIR = path.join(ROOT, 'src', 'generated')

const KINDS = {
  books: { kind: 'book', maxPages: 300, pageWidth: 1100 },
  comics: { kind: 'comic', maxPages: 120, pageWidth: 1600 },
  documents: { kind: 'document', maxPages: 60, pageWidth: 1400 },
  stories: { kind: 'story', maxPages: 60, pageWidth: 1400 },
  videos: { kind: 'video' },
}
const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'])
const VIDEO_EXT = new Set(['.mp4', '.webm', '.mov', '.m4v'])

const log = (...a) => console.log('  ', ...a)
const warn = (...a) => console.warn('⚠️ ', ...a)

// ───────────────────────── helpers ─────────────────────────

const slugify = (s) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item'

const titleFromFilename = (name) =>
  name.replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim()

const naturalSort = (a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })

function hasCommand(cmd) {
  const r = spawnSync(cmd, ['-version'], { stdio: 'ignore' })
  if (r.error) {
    const r2 = spawnSync(cmd, ['-v'], { stdio: 'ignore' })
    return !r2.error
  }
  return true
}
const HAS_PDFTOPPM = hasCommand('pdftoppm')
const HAS_FFMPEG = hasCommand('ffmpeg')
const HAS_FFPROBE = hasCommand('ffprobe')

function hashFile(file) {
  const h = crypto.createHash('sha1')
  h.update(SCRIPT_VERSION)
  h.update(fs.readFileSync(file))
  return h.digest('hex')
}
function hashDir(dir, files) {
  const h = crypto.createHash('sha1')
  h.update(SCRIPT_VERSION)
  for (const f of files) {
    const s = fs.statSync(path.join(dir, f))
    h.update(`${f}:${s.size}:${s.mtimeMs}`)
  }
  return h.digest('hex')
}

const rmrf = (p) => {
  try {
    fs.rmSync(p, { recursive: true, force: true, maxRetries: 3, retryDelay: 60 })
  } catch {
    /* a leftover temp dir is harmless — never break the build over it */
  }
}
const mkdirp = (p) => fs.mkdirSync(p, { recursive: true })
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'))
const toUrl = (...parts) => parts.join('/').replace(/\\/g, '/')
const fileSize = (p) => fs.statSync(p).size
const stripTags = (html) =>
  html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
const countWords = (html) => {
  const t = stripTags(html)
  return t ? t.split(' ').length : 0
}

function readSidecar(dir, base) {
  const p = path.join(dir, `${base}.json`)
  if (!fs.existsSync(p)) return {}
  try {
    return readJson(p)
  } catch (e) {
    throw new Error(`Invalid JSON in ${path.relative(ROOT, p)}: ${e.message}`)
  }
}

function findSiblingImage(dir, base) {
  for (const ext of IMAGE_EXT) {
    const p = path.join(dir, base + ext)
    if (fs.existsSync(p)) return p
  }
  return null
}

async function writeWebp(input, output, width, quality = 78) {
  mkdirp(path.dirname(output))
  const info = await sharp(input, { failOn: 'none' })
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality })
    .toFile(output)
  return { w: info.width, h: info.height }
}

// ─────────────────────── PDF → page images ───────────────────────

async function pdfToPages(pdfPath, outDir, urlBase, { maxPages, pageWidth }) {
  if (!HAS_PDFTOPPM) return null
  const tmp = fs.mkdtempSync(path.join(ROOT, '.tmp-pdf-'))
  try {
    const args = [
      '-jpeg',
      '-jpegopt',
      'quality=92',
      '-scale-to-x',
      String(pageWidth),
      '-scale-to-y',
      '-1',
      '-l',
      String(maxPages),
      pdfPath,
      path.join(tmp, 'p'),
    ]
    const r = spawnSync('pdftoppm', args, { stdio: ['ignore', 'ignore', 'pipe'] })
    if (r.status !== 0) {
      warn(`pdftoppm failed for ${path.basename(pdfPath)}: ${r.stderr?.toString().slice(0, 200)}`)
      return null
    }
    const files = fs.readdirSync(tmp).filter((f) => f.endsWith('.jpg')).sort(naturalSort)
    const pages = []
    let i = 0
    for (const f of files) {
      i++
      const name = `page-${String(i).padStart(3, '0')}.webp`
      const { w, h } = await writeWebp(path.join(tmp, f), path.join(outDir, name), pageWidth)
      pages.push({ src: toUrl(urlBase, name), w, h })
    }
    return pages
  } finally {
    rmrf(tmp)
  }
}

function pdfPageCount(pdfPath) {
  const r = spawnSync('pdfinfo', [pdfPath], { encoding: 'utf8' })
  const m = r.stdout?.match(/Pages:\s+(\d+)/)
  return m ? Number(m[1]) : undefined
}

async function imagesToPages(dir, files, outDir, urlBase, { maxPages, pageWidth }) {
  const pages = []
  let i = 0
  for (const f of files.slice(0, maxPages)) {
    i++
    const name = `page-${String(i).padStart(3, '0')}.webp`
    const { w, h } = await writeWebp(path.join(dir, f), path.join(outDir, name), pageWidth)
    pages.push({ src: toUrl(urlBase, name), w, h })
  }
  return pages
}

// ─────────────────────── DOCX / Markdown → HTML sections ───────────────────────

const CALLOUTS = {
  'KEY TAKEAWAY': 'takeaway',
  'PRACTICAL TIP': 'tip',
  WARNING: 'warning',
  'WORK IT THROUGH': 'example',
  'TRY THIS': 'example',
  NOTE: 'tip',
}

function tidyTables(html) {
  return html.replace(/<table>([\s\S]*?)<\/table>/g, (whole, inner) => {
    const cells = inner.match(/<td[\s>]/g) ?? []
    const rows = inner.match(/<tr>/g) ?? []
    if (cells.length === 1) {
      const body = inner.replace(/^\s*<tr>\s*<td[^>]*>/, '').replace(/<\/td>\s*<\/tr>\s*$/, '')
      const m = body.match(/^<p>(?:<strong>)?([^<]{2,40}?)(?:<\/strong>)?<\/p>/)
      const label = m?.[1]?.trim().toUpperCase()
      if (label && CALLOUTS[label]) {
        const rest = body.slice(m[0].length)
        return `<aside class="callout callout-${CALLOUTS[label]}"><p class="callout-label">${m[1].trim().toLowerCase().replace(/^./, (c) => c.toUpperCase())}</p>${rest}</aside>`
      }
      return `<aside class="callout callout-plain">${body}</aside>`
    }
    // Real table: promote an all-bold first row to a header row.
    let t = inner
    const first = t.match(/<tr>([\s\S]*?)<\/tr>/)
    if (first && rows.length > 1) {
      const tds = first[1].match(/<td[\s\S]*?<\/td>/g) ?? []
      const allBold = tds.length > 0 && tds.every((td) => /^<td[^>]*><p><strong>[^<]*<\/strong><\/p><\/td>$/.test(td))
      if (allBold) {
        const head = first[1].replace(/<td/g, '<th').replace(/<\/td>/g, '</th>')
        t = t.replace(first[0], `<thead><tr>${head}</tr></thead><tbody>`) + '</tbody>'
      }
    }
    return `<div class="table-scroll"><table>${t}</table></div>`
  })
}

function addHeadingIds(html) {
  const used = new Set()
  const headings = []
  const out = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, level, inner) => {
    const text = stripTags(inner)
    let id = slugify(text)
    while (used.has(id)) id += '-2'
    used.add(id)
    if (level === '2') headings.push({ id, text })
    return `<h${level} id="${id}">${inner}</h${level}>`
  })
  return { html: out, headings }
}

function cleanBookHtml(html) {
  return (
    html
      // anchors left over from Word's bookmarks
      .replace(/<a id="[^"]*"><\/a>/g, '')
      // table of contents (field-code junk)
      .replace(/<p><a href="#[^"]*">[^<]*<\/a><\/p>/g, '')
      .replace(/<p>Note: This Table of Contents[\s\S]*?<\/p>/g, '')
      .replace(/<p><strong>CONTENTS<\/strong><\/p>/g, '')
      // the typographic cover table at the very start
      .replace(/^\s*<table>[\s\S]*?<\/table>/, '')
      // dividers made of bullets
      .replace(/<p>(?:•\s*){3,}<\/p>/g, '<hr />')
      // empty paragraphs
      .replace(/<p>\s*<\/p>/g, '')
  )
}

const titleCase = (s) =>
  s
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())

/** Split converted book HTML into one section per top-level heading. */
function splitSections(html, fallbackTitle) {
  // Turn "CHAPTER 3" / "WHO WROTE THIS" label paragraphs into h1 eyebrows.
  html = html.replace(
    /<p><strong>([A-Z0-9 ’'&-]{3,40})<\/strong><\/p>\s*<h1>/g,
    (_, label) => `<h1 data-eyebrow="${titleCase(label)}">`,
  )
  const parts = html.split(/(?=<h1[ >])/)
  const sections = []
  const used = new Set()
  for (const part of parts) {
    const m = part.match(/^<h1(?: data-eyebrow="([^"]*)")?>([\s\S]*?)<\/h1>/)
    if (!m) {
      if (stripTags(part)) {
        // content before the first heading
        sections.push({ title: fallbackTitle, eyebrow: '', body: part })
      }
      continue
    }
    sections.push({ title: stripTags(m[2]), eyebrow: m[1] ?? '', body: part.slice(m[0].length) })
  }
  return sections.map((s) => {
    let id = slugify(s.title)
    while (used.has(id)) id += '-2'
    used.add(id)
    const { html: body, headings } = addHeadingIds(tidyTables(s.body))
    return { id, title: s.title, eyebrow: s.eyebrow, html: body, headings }
  })
}

async function docxToSections(file, outDir, urlBase, { split, title }) {
  mkdirp(outDir)
  let n = 0
  const result = await mammoth.convertToHtml(
    { path: file },
    {
      convertImage: mammoth.images.imgElement(async (img) => {
        const buf = await img.readAsBuffer()
        n++
        const name = `img-${String(n).padStart(2, '0')}.webp`
        mkdirp(outDir)
        await sharp(buf, { failOn: 'none' })
          .resize({ width: 1400, withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(path.join(outDir, name))
        return { src: toUrl(urlBase, name), alt: img.altText || '' }
      }),
      // Word's built-in "toc" styles produce noisy warnings; they're stripped anyway.
      ignoreEmptyParagraphs: true,
    },
  )
  let html = split ? cleanBookHtml(result.value) : result.value.replace(/<a id="[^"]*"><\/a>/g, '')
  let sections
  if (split) {
    sections = splitSections(html, title)
  } else {
    const { html: body, headings } = addHeadingIds(tidyTables(html))
    sections = [{ id: 'main', title, eyebrow: '', html: body, headings }]
  }
  // Give images a meaningful alt text: the section they sit in.
  for (const s of sections) {
    s.html = s.html.replace(/<img src="([^"]+)" alt=""\s*\/?>/g, (_, src) =>
      `<img src="${src}" alt="Illustration for “${s.title.replace(/"/g, '')}”" loading="lazy" />`)
  }
  return sections
}

async function markdownToSections(file, outDir, urlBase, title) {
  const raw = fs.readFileSync(file, 'utf8')
  const { data, content } = matter(raw)
  let html = await marked.parse(content, { gfm: true })
  // Copy relative images next to the converted text.
  const srcDir = path.dirname(file)
  const pending = []
  html = html.replace(/<img([^>]*?)src="([^"]+)"([^>]*)>/g, (whole, a, src, b) => {
    if (/^(https?:)?\/\//.test(src) || src.startsWith('data:')) return whole
    const abs = path.resolve(srcDir, decodeURIComponent(src))
    if (!fs.existsSync(abs)) return whole
    const name = `${slugify(path.basename(abs, path.extname(abs)))}.webp`
    pending.push(writeWebp(abs, path.join(outDir, name), 1400))
    return `<img${a}src="${toUrl(urlBase, name)}"${b} loading="lazy">`
  })
  await Promise.all(pending)
  const { html: body, headings } = addHeadingIds(tidyTables(html))
  return {
    meta: data,
    sections: [{ id: 'main', title: data.title ?? title, eyebrow: '', html: body, headings }],
  }
}

function textToSections(file, title) {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').trim()
  const html = raw
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br />')}</p>`)
    .join('\n')
  return [{ id: 'main', title, eyebrow: '', html, headings: [] }]
}

// ─────────────────────── per-item builders ───────────────────────

/**
 * Every builder returns { generated } — facts derived from the file itself.
 * The result is cached in item.json beside the media, keyed by file hash.
 */

async function buildTextItem(ctx) {
  const { file, ext, outDir, urlBase, kindCfg, title, isBook } = ctx
  let sections
  let mdMeta = {}
  if (ext === '.docx') {
    sections = await docxToSections(file, outDir, urlBase, { split: isBook, title })
  } else if (ext === '.md' || ext === '.markdown') {
    const r = await markdownToSections(file, outDir, urlBase, title)
    sections = r.sections
    mdMeta = r.meta
  } else {
    sections = textToSections(file, title)
  }
  const words = sections.reduce((n, s) => n + countWords(s.html), 0)
  const contentFile = path.join(outDir, 'content.json')
  fs.writeFileSync(contentFile, JSON.stringify({ sections }))
  return {
    generated: {
      content: toUrl(urlBase, 'content.json'),
      chapters: sections.map((s) => ({ id: s.id, title: s.title, eyebrow: s.eyebrow })),
      words,
    },
    mdMeta,
  }
}

async function buildPdfItem(ctx) {
  const { file, outDir, urlBase, kindCfg } = ctx
  const total = pdfPageCount(file)
  const pages = await pdfToPages(file, outDir, urlBase, kindCfg)
  if (!pages) warn(`${path.basename(file)}: showing as download-only (install poppler-utils to render pages).`)
  let cover
  if (pages?.length) {
    cover = toUrl(urlBase, 'cover.webp')
    await writeWebp(path.join(outDir, 'page-001.webp'), path.join(outDir, 'cover.webp'), 640, 74)
  }
  return {
    generated: {
      pages: pages ?? undefined,
      totalPages: total ?? pages?.length,
      truncated: !!(total && pages && total > pages.length),
      cover,
    },
  }
}

async function buildImageFolderItem(ctx) {
  const { dir, files, outDir, urlBase, kindCfg } = ctx
  const pages = await imagesToPages(dir, files, outDir, urlBase, kindCfg)
  await writeWebp(path.join(outDir, 'page-001.webp'), path.join(outDir, 'cover.webp'), 640, 74)
  return {
    generated: { pages, totalPages: files.length, cover: toUrl(urlBase, 'cover.webp') },
  }
}

function probeVideo(file) {
  if (!HAS_FFPROBE) return {}
  const r = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file],
    { encoding: 'utf8' },
  )
  const d = parseFloat(r.stdout)
  return Number.isFinite(d) ? { duration: Math.round(d) } : {}
}

async function buildVideoItem(ctx) {
  const { file, outDir, urlBase, dir, base, sidecar } = ctx
  const generated = probeVideo(file)
  // Poster: your own <name>.jpg/png next to the video, else a frame from it.
  const custom = findSiblingImage(dir, base)
  const posterOut = path.join(outDir, 'poster.webp')
  if (custom) {
    await writeWebp(custom, posterOut, 1280, 80)
    generated.poster = toUrl(urlBase, 'poster.webp')
  } else if (HAS_FFMPEG) {
    const at = Math.max(1, Math.round((generated.duration ?? 20) * 0.06))
    const tmp = path.join(outDir, '_frame.jpg')
    const r = spawnSync(
      'ffmpeg',
      ['-loglevel', 'error', '-y', '-ss', String(at), '-i', file, '-frames:v', '1', tmp],
      { stdio: 'ignore' },
    )
    if (r.status === 0 && fs.existsSync(tmp)) {
      await writeWebp(tmp, posterOut, 1280, 80)
      rmrf(tmp)
      generated.poster = toUrl(urlBase, 'poster.webp')
    }
  }
  // Captions: <name>.vtt (or .srt) beside the video.
  const captions = []
  for (const ext of ['.vtt', '.srt']) {
    const p = path.join(dir, base + ext)
    if (!fs.existsSync(p)) continue
    let text = fs.readFileSync(p, 'utf8')
    if (ext === '.srt') text = 'WEBVTT\n\n' + text.replace(/\r/g, '').replace(/(\d+:\d+:\d+),(\d+)/g, '$1.$2')
    fs.writeFileSync(path.join(outDir, 'captions.vtt'), text)
    captions.push({ src: toUrl(urlBase, 'captions.vtt'), label: sidecar.captionLabel ?? 'English', lang: sidecar.captionLang ?? 'en' })
    break
  }
  if (captions.length) generated.captions = captions
  return { generated }
}

function checkScenarios() {
  const dir = path.join(CONTENT, 'scenarios')
  const ids = new Set()
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.json'))) {
    const fail = (why) => { throw new Error(`Scenario ${f}: ${why}`) }
    const s = readJson(path.join(dir, f))
    for (const k of ['id', 'title', 'device', 'channel', 'from', 'time', 'message', 'hint', 'analysis', 'safeAction']) if (!s[k]) fail(`missing "${k}"`)
    if (ids.has(s.id)) fail(`duplicate id "${s.id}"`)
    ids.add(s.id)
    if (!['phone', 'landline', 'laptop'].includes(s.device)) fail('unknown device')
    if (!Array.isArray(s.flags)) fail('"flags" must be a list')
    const seen = new Set()
    const walk = (list) => {
      if (!Array.isArray(list) || !list.length) fail('needs choices')
      for (const c of list) {
        if (!c.id || !c.label || seen.has(c.id)) fail('each choice needs a label and a unique id')
        seen.add(c.id)
        if (c.then) walk(c.then.choices)
        else if (!['safe', 'ok', 'risky'].includes(c.outcome) || !c.feedback) fail(`choice "${c.id}" needs an outcome and feedback`)
      }
    }
    walk(s.choices)
  }
}

// ─────────────────────── scan ───────────────────────

function listEntries(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.') && !/^readme(\.|$)/i.test(e.name))
    .sort((a, b) => naturalSort(a.name, b.name))
}

function copyOriginal(file, outDir, urlBase, slug) {
  const ext = path.extname(file)
  const name = `${slug}${ext.toLowerCase()}`
  mkdirp(outDir)
  fs.copyFileSync(file, path.join(outDir, name))
  return {
    url: toUrl(urlBase, name),
    ext: ext.slice(1).toLowerCase(),
    bytes: fileSize(file),
  }
}

async function main() {
  const started = Date.now()
  console.log('Take a Moment — building content library')
  mkdirp(MEDIA)
  mkdirp(DATA_DIR)
  checkScenarios()
  if (!HAS_PDFTOPPM) warn('pdftoppm not found: PDFs will be download-only. (apt install poppler-utils)')
  if (!HAS_FFMPEG) warn('ffmpeg not found: videos will have no auto-generated poster. (apt install ffmpeg)')

  const items = []
  const keep = new Set()
  const slugsUsed = new Map() // kind -> Set

  for (const [folder, cfg] of Object.entries(KINDS)) {
    const dir = path.join(CONTENT, folder)
    const entries = listEntries(dir)
    if (!entries.length) continue
    console.log(`\n${folder}/`)
    const used = new Set()
    slugsUsed.set(cfg.kind, used)

    const consumed = new Set() // sibling files that belong to another item
    const jsonFiles = entries.filter((e) => e.isFile() && e.name.endsWith('.json'))
    const mediaBases = new Set(
      entries
        .filter((e) => (e.isFile() && !e.name.endsWith('.json')) || e.isDirectory())
        .map((e) => (e.isFile() ? path.parse(e.name).name : e.name)),
    )

    for (const e of entries) {
      const full = path.join(dir, e.name)
      const ext = path.extname(e.name).toLowerCase()
      const base = e.isDirectory() ? e.name : path.parse(e.name).name

      // Skip files that only support another item (sidecar, poster, captions).
      if (e.isFile()) {
        if (ext === '.json') {
          const j = (() => { try { return readJson(full) } catch { return {} } })()
          const isLink = (j.youtube || j.url || j.src) && cfg.kind === 'video' && !mediaBases.has(base)
          if (!isLink) continue
        } else if (['.vtt', '.srt'].includes(ext)) continue
        else if (IMAGE_EXT.has(ext) && (mediaBases.has(base) && entries.some((x) => x.name !== e.name && path.parse(x.name).name === base))) continue
      }

      let slug = slugify(base)
      while (used.has(slug)) slug += '-2'
      used.add(slug)
      const outDir = path.join(MEDIA, cfg.kind, slug)
      const urlBase = toUrl('media', cfg.kind, slug)
      keep.add(outDir)

      const sidecar = readSidecar(dir, base)
      const baseItem = {
        id: `${cfg.kind}/${slug}`,
        kind: cfg.kind,
        slug,
        title: sidecar.title ?? titleFromFilename(base),
        description: sidecar.description ?? '',
        topics: Array.isArray(sidecar.topics) ? sidecar.topics : sidecar.topics ? [sidecar.topics] : [],
        author: sidecar.author,
        subtitle: sidecar.subtitle,
        date: sidecar.date,
        order: typeof sidecar.order === 'number' ? sidecar.order : undefined,
        featured: sidecar.featured === true ? true : undefined,
        added: undefined,
      }

      // ---- link-only videos (YouTube etc.)
      if (e.isFile() && ext === '.json') {
        const j = readJson(full)
        let yt = j.youtube
        if (!yt && j.url) {
          const m = String(j.url).match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)
          if (m) yt = m[1]
        }
        items.push({
          ...baseItem,
          title: j.title ?? titleFromFilename(base),
          video: yt ? { youtube: yt } : { src: j.src },
          poster: yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : undefined,
        })
        log(`✓ ${baseItem.title} (linked video)`)
        continue
      }

      // ---- decide the build recipe
      const isDirImages = e.isDirectory()
      const isZip = e.isFile() && ['.zip', '.cbz'].includes(ext)
      let recipe = null
      if (cfg.kind === 'video') {
        if (!VIDEO_EXT.has(ext)) { warn(`Skipping ${e.name}: not a video file.`); continue }
        recipe = 'video'
      } else if (isDirImages || isZip) {
        recipe = 'images'
      } else if (ext === '.pdf') {
        recipe = 'pdf'
      } else if (['.docx', '.md', '.markdown', '.txt'].includes(ext)) {
        recipe = 'text'
      } else if (IMAGE_EXT.has(ext)) {
        recipe = 'singleImage'
      } else {
        recipe = 'download'
      }

      const stampFile = path.join(outDir, 'item.json')
      let stamp
      let tmpExtract
      let imgDir = full
      let imgFiles = []
      if (recipe === 'images') {
        if (isZip) {
          tmpExtract = fs.mkdtempSync(path.join(ROOT, '.tmp-zip-'))
          spawnSync('unzip', ['-o', '-q', full, '-d', tmpExtract])
          // find the folder that actually holds the images
          const walk = (d) => {
            const es = fs.readdirSync(d, { withFileTypes: true })
            if (es.some((x) => x.isFile() && IMAGE_EXT.has(path.extname(x.name).toLowerCase()))) return d
            for (const x of es) if (x.isDirectory() && !x.name.startsWith('__')) { const r = walk(path.join(d, x.name)); if (r) return r }
            return null
          }
          imgDir = walk(tmpExtract) ?? tmpExtract
        }
        imgFiles = fs.readdirSync(imgDir).filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase())).sort(naturalSort)
        stamp = isZip ? hashFile(full) : hashDir(imgDir, imgFiles)
      } else {
        stamp = hashFile(full)
      }

      let cached
      if (fs.existsSync(stampFile)) {
        try {
          const prev = readJson(stampFile)
          if (prev.stamp === stamp) cached = prev
        } catch {}
      }

      let generated
      let mdMeta = {}
      let original
      if (cached) {
        generated = cached.generated
        original = cached.original
        mdMeta = cached.mdMeta ?? {}
        log(`• ${baseItem.title} (unchanged)`)
      } else {
        rmrf(outDir)
        mkdirp(outDir)
        const ctx = {
          file: full, dir, base, ext, outDir, urlBase, kindCfg: cfg, sidecar,
          title: baseItem.title, isBook: cfg.kind === 'book',
          files: imgFiles,
        }
        try {
          let r
          if (recipe === 'video') r = await buildVideoItem(ctx)
          else if (recipe === 'pdf') r = await buildPdfItem(ctx)
          else if (recipe === 'images') r = await buildImageFolderItem({ ...ctx, dir: imgDir })
          else if (recipe === 'text') r = await buildTextItem(ctx)
          else if (recipe === 'singleImage') {
            await writeWebp(full, path.join(outDir, 'cover.webp'), 640, 74)
            const { w, h } = await writeWebp(full, path.join(outDir, 'page-001.webp'), cfg.pageWidth ?? 1400)
            r = { generated: { pages: [{ src: toUrl(urlBase, 'page-001.webp'), w, h }], totalPages: 1, cover: toUrl(urlBase, 'cover.webp') } }
          } else r = { generated: {} }
          generated = r.generated
          mdMeta = r.mdMeta ?? {}
          // Keep the original so people can download it (not for image folders).
          if (e.isFile()) original = copyOriginal(full, outDir, urlBase, slug)
          fs.writeFileSync(stampFile, JSON.stringify({ stamp, generated, original, mdMeta }))
          log(`✓ ${baseItem.title}`)
        } catch (err) {
          warn(`Failed on ${e.name}: ${err.stack ?? err}`)
          rmrf(outDir)
          if (tmpExtract) rmrf(tmpExtract)
          continue
        }
      }
      if (tmpExtract) rmrf(tmpExtract)

      // ---- cover: sidecar image > sibling image > generated
      let cover = generated.cover
      const customCover = (sidecar.cover && path.join(dir, sidecar.cover)) || (cfg.kind !== 'video' && e.isFile() ? findSiblingImage(dir, base) : null)
      if (customCover && fs.existsSync(customCover)) {
        const out = path.join(outDir, 'cover-custom.webp')
        await writeWebp(customCover, out, 640, 80)
        cover = toUrl(urlBase, 'cover-custom.webp')
      }

      const merged = {
        ...baseItem,
        title: sidecar.title ?? mdMeta.title ?? baseItem.title,
        description: sidecar.description ?? mdMeta.description ?? '',
        author: sidecar.author ?? mdMeta.author,
        date: sidecar.date ?? (mdMeta.date ? String(mdMeta.date instanceof Date ? mdMeta.date.toISOString().slice(0, 10) : mdMeta.date) : undefined),
        order: baseItem.order ?? (typeof mdMeta.order === 'number' ? mdMeta.order : undefined),
        featured: baseItem.featured ?? (mdMeta.featured === true ? true : undefined),
        topics: baseItem.topics.length ? baseItem.topics : mdMeta.topics ?? [],
        cover: cfg.kind === 'video' ? undefined : cover,
        download: original
          ? { url: original.url, ext: original.ext, bytes: original.bytes }
          : undefined,
        ...(cfg.kind === 'video'
          ? {
              video: {
                src: original?.url,
                poster: generated.poster,
                duration: generated.duration,
                captions: generated.captions,
              },
              poster: generated.poster,
            }
          : {}),
        pages: generated.pages,
        totalPages: generated.totalPages,
        truncated: generated.truncated || undefined,
        content: generated.content,
        chapters: generated.chapters,
        minutes: generated.words ? Math.max(1, Math.round(generated.words / 180)) : undefined,
        pdfOnly: recipe === 'pdf' && !generated.pages ? true : undefined,
        downloadOnly: recipe === 'download' ? true : undefined,
      }
      // Drop undefined so the JSON stays tidy.
      items.push(JSON.parse(JSON.stringify(merged)))
    }
  }

  // Remove media for anything that was deleted from /content.
  for (const k of Object.values(KINDS)) {
    const kdir = path.join(MEDIA, k.kind)
    if (!fs.existsSync(kdir)) continue
    for (const d of fs.readdirSync(kdir)) {
      const p = path.join(kdir, d)
      if (!keep.has(p)) rmrf(p)
    }
  }

  // Sort: explicit order → newest date → title.
  items.sort((a, b) => {
    const ao = a.order ?? 1e6
    const bo = b.order ?? 1e6
    if (ao !== bo) return ao - bo
    if (a.date && b.date && a.date !== b.date) return a.date < b.date ? 1 : -1
    return naturalSort(a.title, b.title)
  })

  fs.writeFileSync(
    path.join(DATA_DIR, 'library.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 1),
  )
  const counts = items.reduce((m, i) => ((m[i.kind] = (m[i.kind] ?? 0) + 1), m), {})
  console.log(`\nDone in ${((Date.now() - started) / 1000).toFixed(1)}s — ${items.length} items`, counts)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
