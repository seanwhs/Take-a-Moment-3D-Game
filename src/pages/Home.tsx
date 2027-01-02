import { guidePath } from '@/lib/guides'
import { Link } from 'react-router'
import { ArrowRight, BookA, ListChecks } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ItemCard } from '@/components/ItemCard'
import { KIND_ICONS } from '@/components/Cover'
import { RuleBands } from '@/components/RuleBands'
import { Helplines } from '@/components/Helplines'
import { CHANNELS } from '@/lib/cleanup'
import { KIND_META, countByKind, items, kindsPresent, startHere, itemPath } from '@/lib/library'
import { scenarios } from '@/game/scenarios'
import { useTitle } from '@/lib/useTitle'

export default function Home() {
  useTitle()
  const picks = startHere(3)
  const firstVideo = items.find((i) => i.kind === 'video')
  const primary = firstVideo ?? picks[0]

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-4 sm:px-6 sm:pt-16">
        <h1 className="font-display max-w-4xl text-4xl leading-[1.08] font-black tracking-tight sm:text-6xl">
          Scams work by rushing you. You are allowed to take a moment.
        </h1>
        <p className="mt-5 max-w-2xl text-xl leading-relaxed">
          Guides, comics, videos and stories that show how scams work, and what to do when one reaches you. Free to read, share and print.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          {primary && (
            <Button asChild size="lg"><Link to={itemPath(primary)}>{primary.kind === 'video' ? 'Watch the 5-minute video' : `Start with “${primary.title}”`} <ArrowRight /></Link></Button>
          )}
          <Button asChild size="lg" variant="outline"><Link to="/check"><ListChecks /> Check a message</Link></Button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-labelledby="rule-h">
        <h2 id="rule-h" className="sr-only">The rule to remember</h2>
        <RuleBands />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6" aria-labelledby="clear-h">
        <h2 id="clear-h" className="font-display text-3xl font-extrabold">Spotted a scam? Report, block, delete.</h2>
        <p className="text-muted-foreground mt-1 text-lg">Choose how it reached you. If you already paid or shared a code, <Link to="/help" className="text-link font-bold">get help first</Link>.</p>
        <ul className="mt-5 flex flex-wrap gap-3">
          {CHANNELS.map((c) => (
            <li key={c.id}><Button asChild size="lg" variant="outline"><Link to={`/report?via=${c.id}`}>{c.short}</Link></Button></li>
          ))}
        </ul>
        <p className="mt-4"><Link to="/card" className="text-link font-bold">Make a card for your fridge</Link></p>
      </section>

      {picks.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-labelledby="start-h">
          <h2 id="start-h" className="font-display text-3xl font-extrabold">Start here</h2>
          <p className="text-muted-foreground mt-1 text-lg">Three good ways in. Pick whichever feels easiest.</p>
          <div className="mt-6 grid gap-6 grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
            {picks.map((i, n) => <ItemCard key={i.id} item={i} eager={n === 0} />)}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-labelledby="journey-h">
        <h2 id="journey-h" className="font-display text-3xl font-extrabold">Your safety journey</h2>
        <p className="mt-2 max-w-2xl text-lg text-muted-foreground">Practise real-life decisions, learn at your pace and build a family plan. Your progress stays on this device.</p>
        <div className="mt-5 grid gap-4 grid-cols-[repeat(auto-fill,minmax(15rem,1fr))]">
          {[[`/play`,'The Pause Room (3D)',`${scenarios.length} live messages, a rapid round, pretend money, zero shame.`],['/practice','Scenario practice','Quick everyday situations with instant feedback.'],['/academy','Safety Academy','Six modules with real lessons — each ends in a summary, a cheat sheet, and practice.'],['/family','Family Safety','Create a shared plan to verify urgent requests.'],['/glossary','Scam dictionary','The tricks, named in plain words.'],['/progress','My Progress','Review your practice and achievements.'],['/anatomy','The Anatomy Lab','Six real-shaped messages, taken apart. Learn the moves, and the words stop working on you.'],
            ['/languages','The card, in your language','One-page defence in English, 中文, Bahasa Melayu and தமிழ் — print it for the fridge.']].map(([to,title,desc])=><Link key={to} to={to} className="rounded-xl border-2 bg-card p-5 no-underline transition hover:border-primary"><span className="block text-lg font-bold">{title}</span><span className="mt-2 block text-sm text-muted-foreground">{desc}</span><span className="mt-4 block font-bold text-link">Explore →</span></Link>)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="bg-primary text-primary-foreground grid gap-6 rounded-2xl p-7 sm:p-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-extrabold">Got a message you are not sure about?</h2>
            <p className="text-lg opacity-90">
              Answer five yes-or-no questions. You will know in a minute whether to stop and verify. Nothing you click is saved or sent anywhere.
            </p>
          </div>
          <div className="md:justify-self-end">
            <Button asChild size="lg" className="bg-pause text-primary hover:bg-pause/90"><Link to="/check">Check a message <ArrowRight /></Link></Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="bg-card grid gap-6 rounded-2xl border-2 p-7 sm:p-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-extrabold">Practise in The Pause Room</h2>
            <p className="text-lg">A small 3D game with {scenarios.length} scenarios — texts, calls and chats, some genuine, most not. A message arrives and you decide what to do. Prefer speed? The rapid round is ten snap judgements, no clocks. The money is pretend, so mistakes cost nothing and teach a lot.</p>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end md:justify-self-end">
            <Button asChild size="lg"><Link to="/play">Play the game <ArrowRight /></Link></Button>
            <Link to="/glossary" className="text-link font-bold inline-flex items-center gap-1"><BookA className="size-4" /> Or look up a trick first</Link>
          </div>
        </div>
      </section>

      {kindsPresent.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-labelledby="browse-h">
          <h2 id="browse-h" className="font-display text-3xl font-extrabold">Browse everything</h2>
          <ul className="mt-6 grid gap-4 grid-cols-[repeat(auto-fill,minmax(19rem,1fr))]">
            {kindsPresent.map((k) => {
              const Icon = KIND_ICONS[k]
              const n = countByKind(k)
              return (
                <li key={k}>
                  <Link to={`/library?kind=${KIND_META[k].param}`} className="bg-card hover:border-primary flex h-full items-start gap-4 rounded-xl border-2 p-5 no-underline">
                    <span className="bg-secondary grid size-14 shrink-0 place-items-center rounded-lg"><Icon className="size-7" /></span>
                    <span>
                      <span className="font-display block text-xl font-bold">{KIND_META[k].plural} <span className="text-muted-foreground text-base font-medium">({n})</span></span>
                      <span className="text-muted-foreground block">{KIND_META[k].blurb}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {guidePath('our-family-scam-plan') && (
        <p className="mx-auto max-w-6xl px-4 pt-6 text-lg sm:px-6"><Link to={guidePath('our-family-scam-plan')!} className="text-link font-bold">Make your family scam plan</Link></p>
      )}

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-labelledby="help-h">
        <h2 id="help-h" className="font-display text-3xl font-extrabold">If it has already happened</h2>
        <p className="text-muted-foreground mt-1 mb-6 max-w-2xl text-lg">Speed matters more than shame. Call your bank first, then these numbers.</p>
        <Helplines />
        <p className="mt-5"><Link to="/help" className="text-link font-bold">What to do in the first hour <ArrowRight className="inline size-4" /></Link></p>
      </section>
    </>
  )
}
