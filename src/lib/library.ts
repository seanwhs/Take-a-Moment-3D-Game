import raw from '@/generated/library.json'

export type Kind = 'book' | 'comic' | 'video' | 'document' | 'story'

export interface Page { src: string; w: number; h: number }
export interface Item {
  id: string
  kind: Kind
  slug: string
  title: string
  subtitle?: string
  description: string
  topics: string[]
  author?: string
  date?: string
  order?: number
  featured?: boolean
  cover?: string
  download?: { url: string; ext: string; bytes: number }
  video?: {
    src?: string
    youtube?: string
    poster?: string
    duration?: number
    captions?: { src: string; label: string; lang: string }[]
  }
  poster?: string
  pages?: Page[]
  totalPages?: number
  truncated?: boolean
  content?: string
  chapters?: { id: string; title: string; eyebrow: string }[]
  minutes?: number
  pdfOnly?: boolean
  downloadOnly?: boolean
}

export interface Section { id: string; title: string; eyebrow: string; html: string; headings: { id: string; text: string }[] }

export const items = (raw as { items: Item[] }).items

export const KIND_META: Record<Kind, { singular: string; plural: string; verb: string; blurb: string; param: string }> = {
  video: { singular: 'Video', plural: 'Videos', verb: 'Watch', blurb: 'Short films you can watch at your own pace.', param: 'videos' },
  comic: { singular: 'Comic', plural: 'Comics', verb: 'Read', blurb: 'Real situations, drawn out panel by panel.', param: 'comics' },
  book: { singular: 'Book', plural: 'Books', verb: 'Read', blurb: 'Full guides, one short chapter at a time.', param: 'books' },
  story: { singular: 'Story', plural: 'Stories', verb: 'Read', blurb: 'Short stories about people who paused.', param: 'stories' },
  document: { singular: 'Handout', plural: 'Handouts', verb: 'Open', blurb: 'One-page guides to print and keep.', param: 'documents' },
}
export const KIND_ORDER: Kind[] = ['video', 'comic', 'book', 'story', 'document']

export const kindFromParam = (p: string | null): Kind | null =>
  (Object.entries(KIND_META).find(([, m]) => m.param === p)?.[0] as Kind) ?? null

export const kindsPresent = KIND_ORDER.filter((k) => items.some((i) => i.kind === k))
export const countByKind = (k: Kind) => items.filter((i) => i.kind === k).length
export const allTopics = [...new Set(items.flatMap((i) => i.topics))].sort((a, b) => a.localeCompare(b))
export const findItem = (kind: string | undefined, slug: string | undefined) =>
  items.find((i) => i.kind === kind && i.slug === slug)
export const itemPath = (i: Item) => `/read/${i.kind}/${i.slug}`

export function mediaUrl(p?: string) {
  if (!p) return ''
  if (/^(https?:)?\/\//.test(p)) return p
  return `${import.meta.env.BASE_URL}${p}`
}

/** A few "start here" picks: featured items first, spread across kinds. */
export function startHere(max = 3): Item[] {
  const picks: Item[] = []
  const usedKinds = new Set<Kind>()
  for (const i of items.filter((x) => x.featured)) {
    if (!usedKinds.has(i.kind)) { picks.push(i); usedKinds.add(i.kind) }
  }
  for (const k of KIND_ORDER) {
    if (picks.length >= max) break
    const first = items.find((i) => i.kind === k)
    if (first && !picks.includes(first)) picks.push(first)
  }
  return picks.slice(0, max)
}

export function formatDuration(s?: number) {
  if (!s) return ''
  return s < 60 ? `${s} sec` : `${Math.round(s / 60)} min`
}
export function formatBytes(b: number) {
  return b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`
}

/** Short facts shown on cards: "12 pages", "5 min", "74 min read". */
export function itemFacts(i: Item) {
  const f: string[] = []
  if (i.kind === 'video' && i.video?.duration) f.push(formatDuration(i.video.duration))
  if ((i.kind === 'comic' || i.kind === 'document') && i.totalPages) f.push(`${i.totalPages} ${i.totalPages === 1 ? 'page' : 'pages'}`)
  if ((i.kind === 'book' || i.kind === 'story') && i.minutes) f.push(`${i.minutes} min read`)
  if (i.kind === 'book' && i.chapters && i.chapters.length > 1) f.push(`${i.chapters.length} chapters`)
  return f
}
