import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowRight, BookOpen, BookX, Search, X } from 'lucide-react'
import { glossary, type GlossaryEntry } from '@/lib/glossary'
import { guidePath } from '@/lib/guides'
import { scenarioById } from '@/game/scenarios'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ReadAloud } from '@/components/ReadAloud'
import { useTitle } from '@/lib/useTitle'

function matches(g: GlossaryEntry, q: string) {
  const hay = `${g.term} ${g.aka.join(' ')} ${g.plain} ${g.tells.join(' ')}`.toLowerCase()
  return hay.includes(q.toLowerCase().trim())
}

function Card({ g }: { g: GlossaryEntry }) {
  const guide = g.read ? guidePath(g.read) : undefined
  const plays = (g.try ?? []).filter(scenarioById)
  return (
    <article id={g.id} className="bg-card scroll-mt-24 space-y-4 rounded-2xl border-2 p-6">
      <header className="space-y-2">
        <h2 className="font-display text-2xl font-extrabold">{g.term}</h2>
        {g.aka.length > 0 && <p className="text-muted-foreground text-lg">also called: {g.aka.join(' · ')}</p>}
      </header>
      <p className="text-lg leading-relaxed">{g.plain}</p>
      <div className="rounded-xl border-2 border-stop bg-stop-soft p-4">
        <p className="font-bold">How to spot it</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-lg">
          {g.tells.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
      <div className="rounded-xl border-2 border-go bg-go-soft p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-lg">What to do</p>
          <ReadAloud targetId={`dow-${g.id}`} resetKey={g.id} />
        </div>
        <p id={`dow-${g.id}`} className="mt-1 text-lg">{g.doNow}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-lg">
        {plays.length > 0 && (
          <Badge variant="secondary" className="text-base">
            Practise it:{' '}
            {plays.map((id, i) => (
              <span key={id}>
                {i > 0 && ' · '}
                <Link to={`/play?s=${id}`} className="text-link font-bold underline">{scenarioById(id)!.title}</Link>
              </span>
            ))}
          </Badge>
        )}
        {guide && (
          <Link to={guide} className="text-link font-bold inline-flex items-center gap-1"><BookOpen className="size-4" /> Read the short guide <ArrowRight className="size-4" /></Link>
        )}
      </div>
      {(g.also ?? []).length > 0 && (
        <p className="text-muted-foreground border-t-2 pt-3 text-base">
          Often beside this one:{' '}
          {(g.also ?? []).map((id, i) => {
            const t = glossary.find((x) => x.id === id)
            return t ? <span key={id}>{i > 0 && ' · '}<Link to={`/glossary?find=${encodeURIComponent(t.term)}`} className="text-link font-bold underline">{t.term}</Link></span> : null
          })}
        </p>
      )}
    </article>
  )
}

export default function Glossary() {
  useTitle('Scam dictionary')
  const [params] = useSearchParams()
  const [q, setQ] = useState(() => params.get('find') ?? '')
  const [letter, setLetter] = useState<string | null>(null)

  const letters = useMemo(() => [...new Set(glossary.map((g) => g.term[0].toUpperCase()))].sort(), [])
  const list = useMemo(
    () => glossary.filter((g) => (!letter || g.term[0].toUpperCase() === letter) && (!q.trim() || matches(g, q))),
    [q, letter],
  )

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-sm font-bold uppercase tracking-wide text-link">Everyday language, minus the fear</p>
      <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">The Scam Dictionary</h1>
      <p className="mt-4 max-w-2xl text-xl text-muted-foreground">
        The names scammers hide behind, in plain words. No jargon, no alarm. Look up a word you heard, or read the list slowly over several visits.
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-3" role="search">
        <label htmlFor="gq" className="sr-only">Search the dictionary</label>
        <span className="relative flex-1 min-w-64">
          <Search className="text-muted-foreground pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2" />
          <input
            id="gq"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search: code, voice, refund, QR…"
            className="bg-card border-input w-full rounded-xl border-2 py-3 pl-12 pr-10 text-lg"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer">
              <X className="size-5" />
            </button>
          )}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Filter by first letter">
        <Button size="sm" variant={letter === null ? 'default' : 'outline'} onClick={() => setLetter(null)}>All</Button>
        {letters.map((l) => (
          <Button key={l} size="sm" variant={letter === l ? 'default' : 'outline'} onClick={() => setLetter(letter === l ? null : l)}>{l}</Button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="bg-card mt-8 space-y-4 rounded-2xl border-2 border-dashed p-8 text-lg">
          <p className="font-bold"><BookX className="mr-2 inline size-5" /> Nothing matches “{q}”. That is not bad news — the dictionary does not know every trick invented yesterday.</p>
          <p>If a word came from a message that worried you the best check is still here: <Link to="/check" className="text-link font-bold">Run the five-question check</Link>{" "}or ask <strong>ScamShield on 1799</strong>.</p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          <p className="text-muted-foreground font-semibold">{list.length} {list.length === 1 ? 'entry' : 'entries'}</p>
          {list.map((g) => <Card key={g.id} g={g} />)}
        </div>
      )}

      <section className="mt-10 rounded-2xl border-2 bg-secondary p-6 text-lg">
        <h2 className="font-display text-2xl font-bold">The three words that end most of these</h2>
        <p className="mt-2">
          Don’t give. Don’t click. <Link to="/play" className="text-link font-bold underline">Verify.</Link> — the dictionary only names the tricks; the Pause Room lets you practise beating them.
        </p>
      </section>
    </div>
  )
}
