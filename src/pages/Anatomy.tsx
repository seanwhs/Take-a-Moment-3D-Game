import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, RotateCcw, Scissors } from 'lucide-react'
import { scenarios } from '@/game/scenarios'
import type { AnatomyRole, MessagePart, Scenario } from '@/game/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useTitle } from '@/lib/useTitle'
import { useGame } from '@/game/store'
import { cn } from '@/lib/utils'

/** What each move is called, in the words this site already teaches. */
const ROLE_INFO: Record<AnatomyRole, { label: string; hint: string; tone: string }> = {
  mask: { label: 'The mask', hint: 'who it pretends to be', tone: 'border-link/40 bg-link/10' },
  hook: { label: 'The feeling', hint: 'the flinch it aims for — worry or want', tone: 'border-pause bg-pause-soft' },
  pressure: { label: 'The clock', hint: 'the hurry, deadline or scarcity it invents', tone: 'border-stop/40 bg-stop-soft' },
  ask: { label: 'The ask', hint: 'what it wants you to do or hand over', tone: 'border-stop bg-stop-soft' },
  clue: { label: 'The tell', hint: 'the detail that gives it away', tone: 'border-go bg-go-soft' },
  out: { label: 'The way out', hint: 'what the honest version looks like', tone: 'border-go bg-go-soft' },
}

interface ProgressEntry { done: string[]; score: number; attempts: number }

function ExerciseView({ sc, onDone, onSkip }: { sc: Scenario; onDone: (perfect: boolean) => void; onSkip: () => void }) {
  const parts = sc.parts as MessagePart[]
  const [assigned, setAssigned] = useState<(AnatomyRole | null)[]>(parts.map(() => null))
  const [picked, setPicked] = useState<AnatomyRole | null>(null)
  const [checked, setChecked] = useState(false)
  const correct = parts.filter((p, i) => assigned[i] === p.r).length
  const doneAll = assigned.every((x) => x !== null)

  const chips = useMemo(() => [...new Set(parts.map((p) => p.r))].sort(), [parts])

  function place(i: number) {
    if (!picked || checked) return
    setAssigned((a) => a.map((x, n) => (n === i ? picked : x)))
  }
  function reset() { setAssigned(parts.map(() => null)); setPicked(null); setChecked(false) }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">“{sc.title}” — {sc.channel}</h2>
        <button type="button" onClick={onSkip} className="text-link font-bold underline cursor-pointer">not today →</button>
      </div>

      <div className="flex flex-wrap gap-2" role="listbox" aria-label="Label chips: pick one, then tap the fragment it belongs to">
        {chips.map((r) => (
          <button key={r} type="button" role="option" aria-selected={picked === r} onClick={() => setPicked(r)} className={cn('rounded-full border-2 px-3.5 py-1.5 text-base font-bold cursor-pointer', picked === r ? ROLE_INFO[r].tone + ' ring-2 ring-primary' : 'bg-card hover:border-primary')}>
            {ROLE_INFO[r].label}
            <span className="text-muted-foreground ml-1.5 text-sm font-semibold">{ROLE_INFO[r].hint}</span>
          </button>
        ))}
      </div>

      <ol className="space-y-2.5">
        {parts.map((p, i) => {
          const a = assigned[i]; const right = checked && a === p.r; const wrong = checked && a !== null && a !== p.r
          return (
            <li key={i}>
              <button type="button" onClick={() => place(i)} disabled={checked || !picked}
                aria-label={`Fragment ${i + 1}: ${p.t}`}
                className={cn('w-full rounded-xl border-2 p-4 text-left text-lg leading-snug transition-colors', picked && !checked && 'cursor-pointer hover:border-primary',
                  !a && 'bg-card', a && checked && right && 'border-go bg-go-soft', a && checked && wrong && 'border-stop bg-stop-soft', a && checked && 'relative', a && !checked && 'border-pause bg-pause-soft')}>
                <span>{p.t}</span>
                {a && <span className={cn('mt-2 inline-block rounded-full px-2.5 py-0.5 text-sm font-bold', checked && right ? 'bg-go text-white' : checked && wrong ? 'bg-stop text-white' : 'bg-secondary')}>{ROLE_INFO[a].label}{checked && wrong && ` → was marked, actually: ${ROLE_INFO[p.r].label}`}</span>}
                {checked && right && <span className="sr-only">correct</span>}
              </button>
              {checked && (
                <p aria-live="polite" className="text-muted-foreground mt-1.5 pl-2 text-base">{p.note}</p>
              )}
            </li>
          )
        })}
      </ol>

      <div className="flex flex-wrap items-center gap-3">
        {!checked
          ? <Button size="lg" disabled={!doneAll} onClick={() => setChecked(true)}><Scissors /> Check my dissection</Button>
          : (
            <>
              <Badge variant={correct === parts.length ? 'go' : 'pause'} className="text-lg">{correct} of {parts.length} labelled right</Badge>
              <Button variant="outline" onClick={reset}><RotateCcw /> Do it again</Button>
              <Button onClick={() => onDone(correct === parts.length)}>Next message <ArrowRight /></Button>
              {correct < parts.length && <p className="text-muted-foreground text-base">Misses are lessons wearing work clothes — the notes above are the actual point.</p>}
            </>
          )}
        {!doneAll && !checked && <span className="text-muted-foreground text-base">label every fragment to check — tap a chip first, then the fragment</span>}
      </div>
    </div>
  )
}

/**
 * The Anatomy Lab: stop reading scam messages whole — take them apart.
 * Every labelled fragment is a move, named in the same words as the five-stage
 * wall and the dictionary, so the reader arrives at the exam already knowing
 * the shape of the question.
 */
export default function Anatomy() {
  useTitle('Anatomy Lab')
  const { markAnatomy } = useGame()
  const bank = scenarios.filter((s) => (s.parts?.length ?? 0) >= 3)
  const [idx, setIdx] = useState(0)
  const [prog, setProg] = useState<ProgressEntry>(() => {
    try { return JSON.parse(localStorage.getItem('tam:game:anatomy') || '{"done":[],"score":0,"attempts":0}') } catch { return { done: [], score: 0, attempts: 0 } }
  })

  function finish(perfect: boolean) {
    const next: ProgressEntry = {
      done: perfect && !prog.done.includes(bank[idx].id) ? [...prog.done, bank[idx].id] : prog.done,
      score: prog.score + (perfect ? 1 : 0),
      attempts: prog.attempts + 1,
    }
    setProg(next)
    try { localStorage.setItem('tam:game:anatomy', JSON.stringify(next)) } catch { /* private */ }
    markAnatomy?.(next)
    setIdx((idx + 1) % bank.length)
  }

  if (bank.length === 0) return <div className="mx-auto max-w-3xl px-4 py-16 text-xl">The lab is being restocked — no annotated messages yet today.</div>

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="text-sm font-bold uppercase tracking-wide text-link">A skill, not a quiz</p>
      <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">The Anatomy Lab</h1>
      <p className="mt-4 max-w-2xl text-xl text-muted-foreground">
        Six real-shaped messages, taken apart sentence by sentence. For each fragment, choose the move it performs — a mask, a feeling, a fake clock, the ask, the tell that betrays it. Scammers recycle these six moves endlessly; once your hands know them, the words on top stop mattering.
      </p>
      <p className="mt-2 text-lg text-muted-foreground"><strong>{prog.done.length} of {bank.length}</strong> dissected perfectly; every attempt teaches, and this page stays on your device.</p>

      <div className="mt-7 space-y-6">
        {bank.map((sc, i) => i === idx ? <ExerciseView key={sc.id} sc={sc} onDone={finish} onSkip={() => setIdx((i + 1) % bank.length)} /> : null)}
      </div>

      <p className="text-muted-foreground mt-8 text-base">
        Finished a few? The same moves are where the <Link to="/check" className="text-link font-bold underline">message checker</Link> looks, the five wall lights of <Link to="/play" className="text-link font-bold underline">The Pause Room</Link> practise them, and the <Link to="/glossary" className="text-link font-bold underline">dictionary</Link> names them one by one.
      </p>
    </div>
  )
}
