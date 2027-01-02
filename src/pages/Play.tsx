import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { guidePath, SCENARIO_GUIDES } from '@/lib/guides'
import { glossaryForFlag } from '@/lib/glossary'
import { ArrowRight, CalendarCheck, Check, CircleAlert, CircleCheck, Lightbulb, Phone, PhoneCall, Laptop, Printer, RotateCcw, Volume2, VolumeX, Zap } from 'lucide-react'
import { CleanUp } from '@/components/CleanUp'
import { viaFor } from '@/lib/cleanup'
import { ReadAloud } from '@/components/ReadAloud'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { GameStage, hasWebGL } from '@/game/GameStage'
import { scenarioById, scenarios } from '@/game/scenarios'
import { bestPauseStreak, bestRound, medalOf, savingsOf, totalLoss, unpromptedSafe, useGame } from '@/game/store'
import { dailyStreak, dayKey, pickDaily } from '@/game/daily'
import { buildRound } from '@/game/rapid'
import { RADAR, RADAR_SEASON } from '@/game/radar'
import { TOUR } from '@/game/tour'
import { SEASONS, seasonOf } from '@/lib/seasons'
import { reviveQueue, topicFreshness } from '@/lib/revive'
import { START_SAVINGS, STAGES, flatChoices, type Choice, type Device, type Medal, type Outcome, type RoundCardResult, type RoundGuess, type RoundRecord, type Scenario } from '@/game/types'
import { play, setSoundEnabled, stopRing, unlockAudio } from '@/game/audio'
import { items, itemPath } from '@/lib/library'
import { siteConfig } from '@/site.config'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'

const money = (n: number) => `S$${n.toLocaleString('en-SG')}`

/** What each wall light means, and what the scammer is trying to get at that step. */
const STAGE_INFO: [string, string, string][] = [
  ['Hook', 'The message landed — a worry, a wish or a surprise.', 'a reply turns an anonymous number into a person worth calling again; their net finds out who is home and reachable.'],
  ['Pressure', 'A fake clock started: hurry, obey, stay on the line.', 'haste does their work for them — a rushed person does not phone a spouse, a bank or a friend to check.'],
  ['Doorway', 'A step was taken inside: a click, a reply, a call-back.', 'your one small action becomes their opening; after a “yes”, the next ask always sounds smaller.'],
  ['Harvest', 'They gathered what they wanted: card, code or confidence.', 'a card, a code or a trusting voice can be used today on you and tomorrow on your whole address book.'],
  ['Cash out', 'Money or identity moved out of your hands.', 'the point of all of it — by the time doubt arrives, the money is gone and the same desk is dialling the next name.'],
]

function useReducedMotion() {
  const [r, setR] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setR(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return r
}

/** "10:55 pm" → minutes from midnight, so the room's light follows the story. */
function minutesOf(time: string): number | null {
  const m = /(\d{1,2})\s*:\s*(\d{2})\s*(am|pm)/i.exec(time)
  if (!m) return null
  let h = parseInt(m[1], 10) % 12
  if (/pm/i.test(m[3])) h += 12
  return h * 60 + parseInt(m[2], 10)
}

const DEVICE_COPY: Record<Device, { arrive: string; action: string; Icon: typeof Phone }> = {
  phone: { arrive: 'Your phone buzzes on the table.', action: 'Pick up the phone', Icon: Phone },
  landline: { arrive: 'The landline is ringing.', action: 'Answer the landline', Icon: PhoneCall },
  laptop: { arrive: 'A new chat message pops up on your laptop.', action: 'Look at the laptop', Icon: Laptop },
}

const TONE: Record<Outcome, { box: string; title: string; Icon: typeof Check }> = {
  safe: { box: 'border-go bg-go-soft', title: 'Well done. You stayed in control.', Icon: CircleCheck },
  ok: { box: 'border-pause bg-pause-soft', title: 'Not harmful, but there is a better move.', Icon: Lightbulb },
  risky: { box: 'border-stop bg-stop-soft', title: 'That is exactly what the scammer hoped for.', Icon: CircleAlert },
}

/** Follow-on: the scam's path, drawn as steps so the wall lights have words attached. */
function Escalation({ scenario, outcome }: { scenario: Scenario; outcome: Outcome }) {
  if (scenario.genuine || !scenario.reach) return null
  const lit = outcome === 'risky' ? scenario.reach : 2
  return (
    <div className="bg-card rounded-2xl border-2 p-6">
      <h3 className="font-display text-2xl font-bold">The road this message was on</h3>
      <ol className="mt-3 space-y-2">
        {STAGE_INFO.slice(0, Math.max(lit, 3)).map(([name, text, gain], i) => {
          const reached = i < lit
          const danger = outcome === 'risky' && reached
          return (
            <li key={name} className={cn('flex items-start gap-3 rounded-xl border-2 px-4 py-2 text-lg', reached ? (danger ? 'border-stop bg-stop-soft' : 'border-pause bg-pause-soft') : 'border-dashed text-muted-foreground')}>
              <span aria-hidden className={cn('mt-1 grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold', reached ? (danger ? 'bg-stop text-white' : 'bg-pause text-primary') : 'bg-secondary')}>{i + 1}</span>
              <span>
                <strong>{name}.</strong> {text}{!reached && <span className="text-base font-medium"> — you kept it from getting this far</span>}
                {reached && <span className="text-muted-foreground block text-base italic">Their aim here: {gain}</span>}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="text-muted-foreground mt-3 text-base">
        {outcome === 'risky'
          ? 'Each scam walks these five steps. Miss one chance to stop it, and the next step starts automatically — that is why the pause is the whole defence.'
          : 'You interrupted the pattern early. Had it continued, these are the steps behind this kind of message.'}
      </p>
      {outcome === 'risky' && <p className="mt-2"><Link to="/glossary" className="text-link font-bold">Name the trick in the Scam Dictionary</Link></p>}
    </div>
  )
}

function DeviceMock({ s }: { s: Scenario }) {
  if (s.device === 'landline') {
    return (
      <div className="bg-card max-w-lg rounded-2xl border-2 p-6">
        <p className="text-muted-foreground flex items-center gap-2 font-semibold"><PhoneCall className="size-5" /> Incoming call · {s.time}</p>
        <p className="font-display mt-2 text-xl font-bold">{s.from}</p>
        <p className="text-muted-foreground mt-4 font-medium">The caller says:</p>
        <blockquote className="font-display mt-1 border-l-4 border-primary pl-4 text-xl leading-relaxed">“{s.message}”</blockquote>
      </div>
    )
  }
  if (s.device === 'laptop') {
    return (
      <div className="bg-card max-w-xl overflow-hidden rounded-xl border-2">
        <div className="bg-secondary flex items-center gap-2 border-b-2 px-4 py-2">
          <span aria-hidden className="flex gap-1.5"><i className="bg-stop size-3 rounded-full" /><i className="bg-pause size-3 rounded-full" /><i className="bg-go size-3 rounded-full" /></span>
          <span className="font-semibold">{s.channel} · {s.time}</span>
        </div>
        <div className="space-y-2 p-5">
          <p className="font-bold">{s.from}</p>
          <p className="bg-muted rounded-xl rounded-tl-sm p-4 text-lg">{s.message}</p>
        </div>
      </div>
    )
  }
  return (
    <div className="bg-primary max-w-sm rounded-[2rem] p-3">
      <div className="bg-card rounded-[1.5rem] p-5">
        <p className="text-muted-foreground text-sm font-semibold">{s.channel} · {s.time}</p>
        <p className="mt-1 font-bold">{s.from}</p>
        <p className="bg-muted mt-3 rounded-2xl rounded-tl-sm p-4 text-lg leading-snug">{s.message}</p>
      </div>
    </div>
  )
}

/** A 10-second breathing pause — the whole lesson of the site, put into practice mid-game. */
function BreathOverlay({ reduce, onDone }: { reduce: boolean; onDone: () => void }) {
  const [left, setLeft] = useState(10)
  useEffect(() => {
    play('bell')
    const t = window.setInterval(() => setLeft((n) => n - 1), 1000)
    const done = window.setTimeout(onDone, 10_000)
    return () => { clearInterval(t); clearTimeout(done) }
  }, [onDone])
  return (
    <div className="bg-primary/40 fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="A breathing pause">
      <div className="bg-card w-full max-w-md rounded-2xl border-2 p-8 text-center space-y-4">
        <div className="mx-auto grid size-40 place-items-center">
          <span className={cn('size-32 rounded-full border-4 border-pause bg-pause-soft', !reduce && 'animate-breathe')} aria-hidden />
          <span className="absolute text-4xl font-black tabular-nums" aria-hidden>{left}</span>
        </div>
        <p className="font-display text-2xl font-extrabold">Breathe out slowly.</p>
        <p className="text-lg">Who contacted whom? If they came to you, you may check through a door you choose yourself. Scammers cannot survive ten honest seconds.</p>
        <Button variant="outline" onClick={onDone}>I’m ready — back to the message</Button>
      </div>
    </div>
  )
}


const MEDAL_INFO: Record<Exclude<Medal, null>, { name: string; text: string }> = {
  bronze: { name: 'Bronze — Doorway crossed', text: 'You have been around the room and taken four messages seriously. That is more than most ever do.' },
  silver: { name: 'Silver — Steady hands', text: 'You pause through the hard ones, and you hardly need the hint any more. The habit is forming.' },
  gold: { name: 'Gold — The room is yours', text: 'Every scenario played, mostly unaided, and a sharp rapid round to prove it. This reflex now travels with you.' },
}


/** Chain turns, shown as the conversation it really is: their line, your move, their next line. */
function Conversation({ s, thread, waiting }: { s: Scenario; thread: { you: string; them: string }[]; waiting: boolean }) {
  return (
    <div className="bg-card max-w-xl rounded-2xl border-2 p-5 sm:p-6" role="log" aria-label="Conversation so far">
      <p className="text-muted-foreground flex items-center gap-2 text-sm font-semibold">
        {s.device === 'landline' ? <PhoneCall className="size-4" /> : s.device === 'laptop' ? <Laptop className="size-4" /> : <Phone className="size-4" />}
        {s.channel} · {s.time} · {s.from}
      </p>
      <ul className="mt-4 space-y-3">
        <li className="bg-muted max-w-[88%] rounded-2xl rounded-tl-sm p-4 text-lg leading-snug">{s.message}</li>
        {thread.map((t, i) => (
          <li key={i} className="space-y-3">
            <div className="bg-pause-soft border-pause ml-auto max-w-[88%] rounded-2xl rounded-tr-sm border-2 p-3.5 text-base font-semibold">
              <span className="text-muted-foreground mr-2 text-xs font-bold uppercase">You</span>{t.you}
            </div>
            <div className={cn('bg-muted max-w-[88%] rounded-2xl rounded-tl-sm p-4 text-lg leading-snug', i === thread.length - 1 && 'animate-fade-in')}>{t.them}</div>
          </li>
        ))}
        {waiting && (
          <li className="text-muted-foreground flex items-center gap-1.5 text-lg" aria-label="The caller is typing">
            <span className="bg-secondary inline-block size-2.5 animate-pulse rounded-full" />
            <span className="bg-secondary inline-block size-2.5 animate-pulse rounded-full [animation-delay:150ms]" />
            <span className="bg-secondary inline-block size-2.5 animate-pulse rounded-full [animation-delay:300ms]" />
            <span className="ml-1 text-base font-semibold">the caller is typing…</span>
          </li>
        )}
      </ul>
      <p className="text-muted-foreground mt-4 text-sm font-semibold">Everything here is a scene. Your choices are yours; their lines are scripted.</p>
    </div>
  )
}

/**
 * The rapid round — ten quick judgements, no money, no clock.
 * Two buttons per message; the truth and one lesson appear after each.
 * Keys: 1 = scam, 2 = genuine, Enter/Space = next.
 */
function RapidRound({ queue, onFinish, onQuit }: { queue: Scenario[]; onFinish: (rec: RoundRecord) => void; onQuit: () => void }) {
  const [i, setI] = useState(0)
  const [results, setResults] = useState<RoundCardResult[]>([])
  const [reveal, setReveal] = useState<RoundCardResult | null>(null)
  const s = queue[Math.min(i, queue.length - 1)]
  const doneCount = results.filter((r) => r.correct).length

  function answer(g: RoundGuess) {
    if (reveal) return
    unlockAudio()
    const correct = (g === 'scam') !== s.genuine
    const r = { scenarioId: s.id, guess: g, correct }
    setResults((prev) => [...prev, r])
    setReveal(r)
    play(correct ? 'round-right' : 'round-wrong')
  }
  function next() {
    if (!reveal) return
    play('page')
    if (i + 1 >= queue.length) {
      let best = 0, cur = 0
      for (const r of results) { cur = r.correct ? cur + 1 : 0; if (cur > best) best = cur }
      onFinish({
        playedAt: new Date().toISOString(),
        dayKey: dayKey(),
        total: queue.length,
        correct: results.filter((r) => r.correct).length,
        bestStreak: best,
        wrong: results.filter((r) => !r.correct).map((r) => r.scenarioId),
      })
      return
    }
    setI(i + 1)
    setReveal(null)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && /input|textarea|select/i.test(el.tagName)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (!reveal && (e.key === '1' || e.key === '2')) { e.preventDefault(); answer(e.key === '1' ? 'scam' : 'safe') }
      else if (reveal && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next() }
      else if (reveal && (e.key === 'ArrowRight' || e.key === 'n')) { e.preventDefault(); next() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  if (!s) return null
  const verdict = reveal
    ? reveal.correct
      ? { box: 'border-go bg-go-soft', title: 'Good call.' }
      : { box: 'border-pause bg-pause-soft', title: 'An easy one to miss — look closer.' }
    : null
  return (
    <section className="space-y-6" aria-label="Rapid round">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-extrabold">Rapid round — first instincts</h2>
          <p className="text-muted-foreground text-lg">Message {Math.min(i + 1, queue.length)} of {queue.length}. No money moves here; the only point is the flinch, trained.</p>
        </div>
        <p className="rounded-xl bg-secondary px-4 py-2 text-lg font-bold" aria-live="polite">Right so far: {doneCount}</p>
      </div>
      <ol className="flex flex-wrap gap-1.5" aria-label="Round progress">
        {queue.map((c, n) => {
          const r = results[n]
          return <li key={c.id + n} aria-hidden className={cn('size-3 rounded-full', n === i && !reveal ? 'bg-pause' : r ? (r.correct ? 'bg-go' : 'bg-stop') : 'bg-secondary')} />
        })}
      </ol>
      <div id="rapid-message" className="flex justify-center"><DeviceMock s={s} /></div>
      {!reveal ? (
        <div className="mx-auto grid max-w-2xl gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => answer('scam')} className="rounded-2xl border-4 border-stop bg-stop-soft p-6 text-left text-xl font-extrabold cursor-pointer hover:opacity-90">
            <CircleAlert className="mb-1 size-8 text-stop" aria-hidden /> It’s a scam<span className="text-muted-foreground mt-1 block text-base font-semibold">Press 1</span>
          </button>
          <button type="button" onClick={() => answer('safe')} className="rounded-2xl border-4 border-go bg-go-soft p-6 text-left text-xl font-extrabold cursor-pointer hover:opacity-90">
            <CircleCheck className="mb-1 size-8 text-go" aria-hidden /> Genuine — looks safe<span className="text-muted-foreground mt-1 block text-base font-semibold">Press 2</span>
          </button>
        </div>
      ) : (
        <div className={cn('mx-auto max-w-2xl space-y-3 rounded-2xl border-2 p-6 text-lg', verdict!.box)} aria-live="polite">
          <h3 className="font-display text-2xl font-extrabold">{verdict!.title}</h3>
          <p><strong>Truth:</strong> that message was {s.genuine ? 'genuine — real organisations do contact you like this' : 'a scam'}.</p>
          <p>{s.analysis}</p>
          <p><strong>The safe move:</strong> {s.safeAction}</p>
          {s.flags.length > 0 && !s.genuine && (
            <ul className="flex flex-wrap gap-2" aria-label="What gave it away">
              {s.flags.map((f) => <li key={f}><Badge variant="stop">{f}</Badge></li>)}
            </ul>
          )}
          <div className="flex flex-wrap gap-3 pt-1">
            <Button size="lg" onClick={next}>{i + 1 >= queue.length ? 'Finish the round' : 'Next message'} <ArrowRight /> <span aria-hidden className="opacity-60">(Enter)</span></Button>
            <ReadAloud targetId="rapid-message" resetKey={s.id} />
          </div>
        </div>
      )}
      <p className="text-muted-foreground text-base">Changed your mind about the pace? <button type="button" onClick={onQuit} className="text-link font-bold underline cursor-pointer">Leave this round</button> — nothing is lost.</p>
    </section>
  )
}

export default function Play() {
  useTitle('The Pause Room')
  const { phase, scenarioId, results, hintShown, settings, attempts, daily, rounds, hellos, start, open, choose, retry, next, toMenu, resetAll, showHint, setSetting, markDaily, recordRound, petCat, firsts } = useGame()
  const [roundQueue, setRoundQueue] = useState<Scenario[] | null>(null)
  const [roundSummary, setRoundSummary] = useState<RoundRecord | null>(null)
  const [season, setSeason] = useState<number>(seasonOf().month)
  const reduceMotion = useReducedMotion()
  const [webgl] = useState(hasWebGL)
  const scenario = scenarioById(scenarioId)
  const result = scenario ? results[scenario.id] : undefined
  const savings = savingsOf(results)
  const show3D = webgl && !settings.textOnly
  const book = items.find((i) => i.kind === 'book' && i.chapters?.some((c) => c.id === 'practice-lab-scam-or-safe'))
  const panel = useRef<HTMLDivElement>(null)
  const [params] = useSearchParams()
  const [filter, setFilter] = useState<'all' | 'todo' | 'fooled' | Device>('all')

  // Deep link from the dictionary or library: /play?s=<scenario-id> jumps straight in.
  // /play?daily opens today's pause from anywhere (links, reminders).
  useEffect(() => {
    const s = params.get('s')
    if (s && scenarioById(s)) { start(s); return }
    // Valueless flags (?daily, ?round) arrive as empty strings — check presence, not truth.
    if (params.has('daily')) { const d = pickDaily(scenarios); if (d) start(d.id) }
    if (params.has('round')) { const q = buildRound(scenarios, 10, 0).queue; if (q.length) setRoundQueue(q) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Sound follows the player's toggle and never plays before a first gesture.
  useEffect(() => { setSoundEnabled(settings.sound) }, [settings.sound])
  useEffect(() => {
    if (phase === 'arrive' && scenario) {
      stopRing()
      const t = window.setTimeout(() => {
        if (scenario.device === 'landline') play('ring-landline')
        else if (scenario.device === 'phone') play('buzz-phone')
        else play('ping-laptop')
      }, 500)
      return () => clearTimeout(t)
    }
    stopRing()
  }, [phase, scenario])
  useEffect(() => { if (phase === 'summary') play('chime-up') }, [phase])

  const [turn, setTurn] = useState<Choice['then']>()
  const [paused, setPaused] = useState(false)
  const [thread, setThread] = useState<{ you: string; them: string }[]>([])
  const [typing, setTyping] = useState(false)
  useEffect(() => { if (phase !== 'message') { setTurn(undefined); setPaused(false); setThread([]); setTyping(false) } }, [phase, scenarioId])
  // the caller's next line appears after a real-feeling beat (never under reduced motion)
  useEffect(() => {
    if (!typing) return
    const t = window.setTimeout(() => setTyping(false), 950)
    return () => clearTimeout(t)
  }, [typing])
  const shuffled = useMemo(() => {
    const list = [...(turn?.choices ?? scenario?.choices ?? [])]
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[list[i], list[j]] = [list[j], list[i]]
    }
    return list
  }, [scenario, turn, phase])

  useEffect(() => { panel.current?.focus({ preventScroll: true }) }, [phase, scenarioId, roundQueue])
  // Keyboard: 1–4 pick a choice, H asks for the hint, B takes the moment.
  useEffect(() => {
    if (phase !== 'message' || !scenario || turn) return
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && /input|textarea|select/i.test(el.tagName)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= shuffled.length) { e.preventDefault(); decide(shuffled[n - 1]) }
      else if (e.key.toLowerCase() === 'h' && !hintShown) { unlockAudio(); play('tap'); showHint() }
      else if (e.key.toLowerCase() === 'b') { unlockAudio(); setPaused((p) => !p) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const stage = useMemo(() => {
    if (phase === 'message' && scenario && !scenario.genuine && turn) {
      // live wall: the scam walks its own road while the player answers
      return { lit: Math.min(scenario.reach, turn.stage ?? 2), tone: 'amber' as const, threat: false }
    }
    if (phase !== 'result' || !scenario || !result) return { lit: 0, tone: 'amber' as const, threat: false }
    if (scenario.genuine) return { lit: 0, tone: 'amber' as const, threat: false }
    return result.outcome === 'risky'
      ? { lit: scenario.reach, tone: 'red' as const, threat: true }
      : { lit: 2, tone: 'amber' as const, threat: false }
  }, [phase, scenario, result, turn])

  const arriveDevice = phase === 'arrive' && scenario ? scenario.device : null
  const sceneMinutes = scenario && phase !== 'menu' && phase !== 'summary' ? minutesOf(scenario.time) : null
  const done = scenarios.filter((s) => results[s.id]).length
  const streak = bestPauseStreak(attempts)
  const quietSafe = unpromptedSafe(firsts, attempts)
  const lastWrong = rounds.at(-1)?.wrong ?? []
  const bestScore = bestRound(rounds)
  const medal = medalOf(results, firsts, attempts, rounds, scenarios.length)
  const tourDone = TOUR.filter((t) => results[t.room]).length
  const nextStop = TOUR.find((t) => !results[t.room])
  const currentStop = scenario ? TOUR.find((t) => t.room === scenario.id) : undefined

  function startRound() {
    unlockAudio()
    play('tap')
    const q = buildRound(scenarios, 10, rounds.length, lastWrong).queue
    if (q.length) setRoundQueue(q)
  }
  function finishRound(rec: RoundRecord) {
    recordRound(rec)
    setRoundQueue(null)
    setRoundSummary(rec)
    if (!daily.includes(rec.dayKey)) markDaily(rec.dayKey)
    play('chime-up')
  }

  // Today's pause: one scenario per calendar day, chosen from the date itself.
  const todayKey = dayKey()
  const dailyToday = useMemo(() => pickDaily(scenarios, todayKey), [todayKey])
  const didToday = daily.includes(todayKey)
  const dayStreak = dailyStreak(daily)
  useEffect(() => {
    if (phase === 'result' && scenario && scenario.id === dailyToday?.id && !daily.includes(todayKey)) {
      markDaily(todayKey)
      play('chime-up')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, scenario?.id])

  const visible = scenarios.filter((s) =>
    filter === 'all' ? true
      : filter === 'todo' ? !results[s.id]
      : filter === 'fooled' ? results[s.id]?.outcome === 'risky'
      : s.device === filter,
  )

  function decide(c: Choice) {
    unlockAudio()
    play('tap')
    if (c.then) {
      if (reduceMotion) setTurn(c.then)
      else { setTyping(true); window.setTimeout(() => setTurn(c.then), 950) }
      setThread((t) => [...t, { you: c.label, them: c.then!.message }])
      play('page')
      setPaused(false)
      return
    }
    choose(c.id)
    if (c.outcome === 'safe') play('safe')
    else if (c.outcome === 'ok') play('ok')
    else {
      play('risky')
      if ((c.loss ?? 0) > 0) window.setTimeout(() => play('coin'), 650)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10" onPointerDown={unlockAudio}>
      <header className="max-w-3xl no-print space-y-3">
        <h1 className="font-display text-4xl font-black sm:text-5xl">The Pause Room</h1>
        <p className="text-lg">
          Practise before it is real. A message arrives, and you decide what to do. Everything here is pretend, including the money, and nothing leaves your device.
        </p>
      </header>

      <div className="no-print mt-6 flex flex-wrap items-center gap-3">
        <Button variant={settings.textOnly ? 'default' : 'outline'} size="sm" aria-pressed={settings.textOnly} onClick={() => setSetting('textOnly', !settings.textOnly)}>
          Text-only mode
        </Button>
        {show3D && (
          <Button variant={settings.low ? 'default' : 'outline'} size="sm" aria-pressed={settings.low} onClick={() => setSetting('low', !settings.low)}>
            Low graphics
          </Button>
        )}
        <Button variant={settings.sound ? 'default' : 'outline'} size="sm" aria-pressed={settings.sound} onClick={() => setSetting('sound', !settings.sound)}>
          {settings.sound ? <><Volume2 /> Sound on</> : <><VolumeX /> Sound off</>}
        </Button>
        {!webgl && <span className="text-muted-foreground">3D isn’t available on this device, so the game runs as text.</span>}
      </div>

      {show3D && (
        <div className="bg-card mt-5 h-[min(50vh,28rem)] min-h-72 overflow-hidden rounded-2xl border-2">
          <GameStage
            device={arriveDevice}
            lit={stage.lit}
            litTone={stage.tone}
            savingsRatio={savings / START_SAVINGS}
            threat={stage.threat}
            reduceMotion={reduceMotion}
            low={settings.low}
            onDevice={(d: Device) => { if (phase === 'arrive' && scenario?.device === d) open() }}
            onFail={() => setSetting('textOnly', true)}
            minutes={sceneMinutes}
            showLabels={phase === 'menu' && !roundQueue}
            canPet={phase === 'menu' && !roundQueue}
            onPet={() => { unlockAudio(); play('purr'); petCat() }}
            dailyDone={didToday}
            dateLabel={new Date().toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' })}
            onTea={() => { unlockAudio(); play('pour'); setPaused(true) }}
          />
        </div>
      )}

      <div className="mt-4 grid items-center gap-4 md:grid-cols-[auto_1fr]">
        <p className="bg-card rounded-xl border-2 px-4 py-2 text-lg font-bold" aria-live="polite">
          Pretend savings: <span className={cn(savings < START_SAVINGS && 'text-stop')}>{money(savings)}</span>
          <span className="text-muted-foreground text-base font-medium"> of {money(START_SAVINGS)}</span>
          {streak >= 2 && (
            <span className="text-muted-foreground no-print ml-3 rounded-full bg-secondary px-3 py-1 text-base font-semibold" title="Safe choices in a row — no break since your last misstep">
              Pause streak: {streak}
            </span>
          )}
        </p>
        <ol className="flex flex-wrap gap-2" aria-label="The five stages of a scam">
          {STAGES.map((name, i) => {
            const on = i < stage.lit
            return (
              <li key={name} title={`${name} — ${STAGE_INFO[i][1]} Their aim: ${STAGE_INFO[i][2]}`} className={cn('rounded-full border-2 px-3 py-1 text-sm font-semibold', on ? (stage.tone === 'red' ? 'border-stop bg-stop text-white' : 'border-pause bg-pause text-primary') : 'bg-card')}>
                {name}{on && <span className="sr-only"> (reached)</span>}
              </li>
            )
          })}
        </ol>
      </div>

      <div ref={panel} tabIndex={-1} className="mt-8 outline-none" aria-label="Game">
        {paused && <BreathOverlay reduce={reduceMotion} onDone={() => setPaused(false)} />}
        {roundQueue && <RapidRound queue={roundQueue} onFinish={finishRound} onQuit={() => setRoundQueue(null)} />}
        {!roundQueue && phase === 'menu' && (
          <section className="space-y-6">
            {roundSummary && (
              <section className={cn('rounded-2xl border-2 p-5 sm:p-6', roundSummary.correct >= 8 ? 'border-go bg-go-soft' : 'bg-card')} aria-label="Rapid round result" role="status">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-extrabold">Round complete — {roundSummary.correct} of {roundSummary.total}</h3>
                  <Button variant="ghost" size="sm" onClick={() => setRoundSummary(null)}>Close</Button>
                </div>
                <p className="text-lg">
                  {roundSummary.correct >= 9 ? 'Nine or ten: the reflex is yours now — real messages will meet this same calm.'
                    : roundSummary.correct >= 7 ? 'Solid. The misses are the lesson, and the next round brings them back until they click.'
                    : 'Rounds like this are the bargain of the room — pretend slips, real habits. The tricky ones come again.'}
                  {roundSummary.bestStreak >= 4 && <> Longest run inside it: <strong>{roundSummary.bestStreak} in a row</strong>.</>}
                </p>
                {roundSummary.wrong.length > 0 && (
                  <p className="text-muted-foreground mt-2 text-base">
                    Sit with these again:{' '}
                    {roundSummary.wrong.map((id) => scenarioById(id)).filter(Boolean).map((sc) => (
                      <button key={sc!.id} type="button" onClick={() => { setRoundSummary(null); start(sc!.id) }} className="text-link font-bold underline cursor-pointer mr-2">{sc!.title} →</button>
                    ))}
                  </p>
                )}
                <Button className="mt-3" onClick={startRound}><Zap /> Another round</Button>
              </section>
            )}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl font-extrabold">Choose a scenario</h2>
                <p className="text-muted-foreground mt-1 text-lg">{done} of {scenarios.length} finished. Start anywhere. {quietSafe > 0 && <span className="font-semibold">{quietSafe} handled calmly and unaided.</span>} {medal && (
                  <span className="ml-1 rounded-full bg-pause px-3 py-1 text-base font-bold text-primary" title={MEDAL_INFO[medal].text}>Medal: {MEDAL_INFO[medal].name}</span>
                )} {hellos > 0 && <span title="Greeting the cat is not a feature; it is just allowed.">· Milo has been greeted {hellos} time{hellos > 1 ? 's' : ''}.</span>}</p>
              </div>
              <Button size="lg" onClick={() => { const first = scenarios.find((s) => !results[s.id]) ?? scenarios[0]; start(first.id) }}>
                {done === 0 ? 'Start the first one' : done === scenarios.length ? 'Play again' : 'Continue'} <ArrowRight />
              </Button>
            </div>

            {done === 0 && (
              <div className="bg-pause-soft border-pause rounded-2xl border-2 p-5 text-lg" role="note">
                <p className="font-bold">New here? Three things to know.</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>All money in this room is pretend. Mistakes here cost nothing, which is the point.</li>
                  <li>One message arrives at a time. Read it, breathe, tap any button in any order.</li>
                  <li>Nothing is uploaded. Your results live inside this browser only.</li>
                  <li>Prefer the keyboard? Number keys pick choices; H is the hint, B the breathing pause.</li>
                </ul>
              </div>
            )}

            {dailyToday && !didToday && (
              <section className="bg-card flex flex-wrap items-center gap-4 rounded-2xl border-2 border-primary p-5 sm:p-6" aria-label="Today’s pause">
                <span aria-hidden className="bg-pause-soft text-primary grid size-14 shrink-0 place-items-center rounded-full"><CalendarCheck className="size-7" /></span>
                <div className="min-w-0 grow">
                  <p className="text-muted-foreground text-sm font-bold">Today’s pause · {new Date().toLocaleDateString('en-SG', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                  <h3 className="font-display text-2xl font-extrabold">{dailyToday.title}</h3>
                  <p className="text-lg">One message a day keeps the reflex sharp. Twenty seconds, then back to your day — it changes tomorrow.</p>
                </div>
                <div className="flex items-center gap-3">
                  {dayStreak >= 2 && <span className="bg-secondary rounded-full px-3 py-1 text-base font-semibold" title="Days in a row with a pause finished">Daily streak: {dayStreak}</span>}
                  <Button size="lg" onClick={() => start(dailyToday.id)}>Play today’s pause <ArrowRight /></Button>
                </div>
              </section>
            )}
            {dailyToday && didToday && (
              <section className="bg-card flex flex-wrap items-center gap-4 rounded-2xl border-2 p-5" aria-label="Today’s pause">
                <span aria-hidden className="bg-go-soft text-go grid size-12 shrink-0 place-items-center rounded-full"><CircleCheck className="size-6" /></span>
                <div className="min-w-0 grow">
                  <p className="font-display text-xl font-bold">Today’s pause — done. Well kept.</p>
                  <p className="text-muted-foreground text-base">Today was “{dailyToday.title}”. A new message arrives tomorrow. {dayStreak > 1 && <span className="font-semibold">Daily streak: {dayStreak} days.</span>}</p>
                </div>
                <Button variant="outline" onClick={() => start(dailyToday.id)}><RotateCcw /> Sit with it again</Button>
              </section>
            )}

            {tourDone < TOUR.length && (
              <section className="bg-card rounded-2xl border-2 border-primary p-5 sm:p-6" aria-label="Guided first hour">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-extrabold">Your first hour here</h3>
                    <p className="text-lg">A six-room walk, in the order the lessons build on each other — two of them are not scams at all, so the room teaches calm as well as doubt. {tourDone}/6 kept{nextStop ? ` · next: “${scenarioById(nextStop.room)?.title}”` : ' — the map is yours; stay as long as you like.'}</p>
                  </div>
                  <Button onClick={() => { if (nextStop) { play('tap'); start(nextStop.room) } }}>
                    {tourDone === 0 ? 'Begin the walk' : 'Continue the walk'} <ArrowRight />
                  </Button>
                </div>
                <ol className="mt-3 flex flex-wrap gap-1.5" aria-hidden>
                  {TOUR.map((t) => <li key={t.room} className={cn('size-3 rounded-full', results[t.room] ? 'bg-go' : 'bg-secondary')} />)}
                </ol>
              </section>
            )}

            <section className="bg-card flex flex-wrap items-center gap-4 rounded-2xl border-2 border-pause p-5 sm:p-6" aria-label="Rapid round">
              <span aria-hidden className="bg-pause-soft text-primary grid size-14 shrink-0 place-items-center rounded-full text-3xl">⚡</span>
              <div className="min-w-0 grow">
                <h3 className="font-display text-2xl font-extrabold">Scam or safe — rapid round</h3>
                <p className="text-lg">Ten messages, two buttons each, no clocks and no consequences. The round mixes in real messages on purpose — safety has to be recognisable too.</p>
                <p className="text-muted-foreground mt-1 text-base">{rounds.length > 0 ? <><span className="font-semibold">Best so far: {bestScore} of 10.</span> Across {rounds.length} round{rounds.length > 1 ? 's' : ''}. Wrong calls return next round until they feel obvious.</> : 'No rounds yet. About two minutes, start and stop whenever.'}</p>
              </div>
              <Button size="lg" onClick={startRound}><Zap /> Play a rapid round <ArrowRight /></Button>
            </section>

            <section className="bg-card rounded-2xl border-2 p-5 sm:p-6" aria-label="On the radar" id="radar">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl font-extrabold">On our radar</h3>
                <p className="text-muted-foreground text-base">What police flagged while these rooms were built · {RADAR_SEASON}</p>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {RADAR.map((r) => {
                  const sc = scenarios.find((x) => x.id === r.scenarioId)
                  return (
                    <li key={r.label}>
                      <button type="button" disabled={!sc} onClick={() => { if (sc) { setRoundQueue(null); start(sc.id) } }} className="hover:border-primary flex w-full items-start gap-3 rounded-xl border-2 p-4 text-left cursor-pointer disabled:cursor-default">
                        <span aria-hidden className="bg-stop-soft text-stop mt-0.5 grid size-8 shrink-0 place-items-center rounded-full text-base font-black">!</span>
                        <span>
                          <span className="font-display block text-lg font-bold">{r.label}</span>
                          <span className="text-muted-foreground block text-base">{r.blurb}</span>
                          {sc && <span className="text-link block text-base font-bold underline underline-offset-4">Practise: {sc.title} →</span>}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>

              {/* the scam year */}
              <div className="mt-5 border-t-2 pt-4">
                <p className="font-display text-xl font-bold">The scam year</p>
                <p className="text-muted-foreground text-base">Every season turns the dial somewhere. Tap a month to read its weather, and sit in the rooms that practise it.</p>
                <ol className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Months of the scam year">
                  {SEASONS.map((se) => (
                    <li key={se.month}>
                      <button type="button" role="tab" aria-selected={season === se.month} onClick={() => { play('tap'); setSeason(se.month) }} className={cn('flex flex-col items-center gap-0.5 rounded-lg border-2 px-2.5 py-1.5 text-sm font-bold cursor-pointer', season === se.month ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:border-primary')}>
                        <span>{se.label}</span>
                        {seasonOf().month === se.month && <span aria-hidden className={cn('size-1.5 rounded-full', season === se.month ? 'bg-pause' : 'bg-stop')} title="this month right now" />}
                      </button>
                    </li>
                  ))}
                </ol>
                {(() => {
                  const se = SEASONS.find((x) => x.month === season)!
                  return (
                    <div className="bg-pause-soft mt-3 rounded-xl border-2 border-pause p-4">
                      <p className="font-display text-lg font-bold">{se.theme}{se.month === seasonOf().month && <span className="bg-stop ml-2 rounded-full px-2 py-0.5 text-xs font-bold text-white">live now</span>}</p>
                      <p className="text-lg">{se.why}</p>
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {se.rooms.map((rid) => {
                          const sc = scenarios.find((x) => x.id === rid)
                          return sc ? (
                            <li key={rid}>
                              <button type="button" onClick={() => { setRoundQueue(null); start(sc.id) }} className="bg-card rounded-full border-2 border-primary px-3 py-1 text-base font-bold cursor-pointer hover:bg-accent">{sc.title} →</button>
                            </li>
                          ) : null
                        })}
                      </ul>
                    </div>
                  )
                })()}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button variant="outline" onClick={() => {
                    const q = reviveQueue(scenarios, topicFreshness(attempts, scenarios), 10)
                    if (q.length) { unlockAudio(); play('tap'); setRoundQueue(q) }
                  }}><RotateCcw /> Revive round — my fading tricks <ArrowRight /></Button>
                  <p className="text-muted-foreground text-sm">A short round built only from the rooms whose lessons are getting old — the spacing effect, applied to your own record.</p>
                </div>
              </div>
            </section>

            <div className="flex flex-wrap items-center gap-2" aria-label="Filter scenarios">
              {(
                [
                  ['all', `All (${scenarios.length})`],
                  ['todo', `Not played yet (${scenarios.length - done})`],
                  ['fooled', `Fooled me (${scenarios.filter((s) => results[s.id]?.outcome === 'risky').length})`],
                  ['phone', 'On the phone'],
                  ['landline', 'On the landline'],
                  ['laptop', 'On the laptop'],
                ] as [typeof filter, string][]
              ).map(([id, label]) => (
                <Button key={id} size="sm" variant={filter === id ? 'default' : 'outline'} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</Button>
              ))}
            </div>

            {visible.length === 0 ? (
              <p className="text-muted-foreground text-lg">Nothing fits that filter — which is often good news here. <button type="button" onClick={() => setFilter('all')} className="text-link font-bold underline cursor-pointer">Show all</button></p>
            ) : (
              <ul className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
                {visible.map((s) => {
                  const r = results[s.id]
                  return (
                    <li key={s.id}>
                      <button type="button" onClick={() => start(s.id)} className="bg-card hover:border-primary flex h-full w-full flex-col items-start gap-2 rounded-xl border-2 p-5 text-left cursor-pointer">
                        <span className="flex items-center gap-2">
                          <Badge variant="secondary">{s.channel}</Badge>
                          {s.genuine && <Badge variant="go">Genuine?</Badge>}
                          {r && <Badge variant={r.outcome === 'risky' ? 'stop' : r.outcome === 'ok' ? 'pause' : 'go'}>{r.outcome === 'risky' ? 'Fooled' : r.outcome === 'ok' ? 'Fine' : 'Safe'}</Badge>}
                        </span>
                        <span className="font-display text-xl font-bold">{s.title}</span>
                        <span className="text-link font-semibold underline underline-offset-4">{r ? 'Play it again' : 'Play'}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
            {done > 0 && <Button variant="outline" onClick={resetAll}><RotateCcw /> Clear my progress</Button>}
          </section>
        )}

        {!roundQueue && phase === 'arrive' && scenario && (() => {
          const { arrive, action, Icon } = DEVICE_COPY[scenario.device]
          return (
            <section className="bg-card max-w-2xl space-y-4 rounded-2xl border-2 p-6 sm:p-8">
              <p className="text-muted-foreground text-lg font-semibold">{scenario.time} · {scenario.title}</p>
              {currentStop && !result && <p className="bg-pause-soft rounded-xl border-2 border-pause p-3.5 text-lg">{currentStop.before}</p>}
              <h2 className="font-display text-3xl font-extrabold">{arrive}</h2>
              {show3D && <p className="text-lg">Tap the glowing device in the room, or use the button.</p>}
              {result && (
                <p className="text-muted-foreground text-lg font-medium">
                  Last time here: {result.outcome === 'risky' ? 'you were fooled. Try a different move this time.' : result.outcome === 'ok' ? 'you got through fine. Can you find the strongest move?' : 'you stayed safe. Do it again from memory.'}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                <Button size="lg" onClick={() => { unlockAudio(); stopRing(); play('tap'); open() }}><Icon /> {action}</Button>
                <Button size="lg" variant="outline" onClick={toMenu}>Back to the list</Button>
              </div>
            </section>
          )
        })()}

        {phase === 'message' && scenario && (
          <section className="space-y-6">
            <h2 className="font-display text-3xl font-extrabold">{scenario.title}</h2>
            <div id="game-message">
              {thread.length === 0 ? (
                <DeviceMock s={scenario} />
              ) : (
                <Conversation s={scenario} thread={thread} waiting={typing} />
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <ReadAloud targetId="game-message" resetKey={`${scenario.id}-${turn?.message ?? ''}`} />
              <Button variant="secondary" size="sm" aria-expanded={paused} onClick={() => { unlockAudio(); setPaused((p) => !p) }}>Take a moment</Button>
            </div>
            <div className="max-w-2xl space-y-3">
              <h3 className="font-display text-2xl font-bold">What do you do?</h3>
              <ul className="space-y-3">
                {shuffled.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => { unlockAudio(); decide(c) }} className="bg-card hover:border-primary hover:bg-accent w-full rounded-xl border-2 p-4 text-left text-lg font-semibold transition-colors cursor-pointer">
                      {c.label}
                    </button>
                  </li>
                ))}
              </ul>
            <p aria-hidden className="text-muted-foreground text-sm font-semibold">Keyboard: {shuffled.map((_, i) => i + 1).join(', ')} pick a choice · H hint · B a moment.</p>
              {hintShown ? (
                <p className="bg-pause-soft rounded-xl border-2 border-pause p-4 text-lg"><strong>Hint:</strong> {scenario.hint} Remember: {siteConfig.rule.map((r) => r.word).join(' ')}</p>
              ) : (
                <Button variant="secondary" onClick={() => { unlockAudio(); play('tap'); showHint() }}><Lightbulb /> Give me a hint</Button>
              )}
            </div>
          </section>
        )}

        {!roundQueue && phase === 'result' && scenario && result && (() => {
          const choice = flatChoices(scenario.choices).find((c) => c.id === result.choiceId)!
          const tone = TONE[result.outcome]
          const last = scenarios.every((s) => results[s.id])
          return (
            <section id="game-result" className="max-w-3xl space-y-6" aria-live="polite">
              <ReadAloud targetId="game-result" resetKey={scenario.id} />
              <div className={cn('space-y-3 rounded-2xl border-2 p-6 sm:p-8', tone.box)}>
                <h2 className="font-display flex items-start gap-3 text-3xl font-extrabold"><tone.Icon className="mt-1 size-8 shrink-0" /> {tone.title}</h2>
                <p className="text-lg"><strong>You chose:</strong> {choice.label}</p>
                <p className="text-lg">{choice.feedback}</p>
                {result.loss > 0 && <p className="text-stop text-xl font-bold">Pretend loss: {money(result.loss)}</p>}
                {result.outcome === 'risky' && <p className="text-lg font-medium">Being fooled does not mean you are foolish. This is practice, and now you know.</p>}
              </div>

              {currentStop && <p className="bg-go-soft rounded-xl border-2 border-go p-4 text-lg font-medium">Tour note: {currentStop.after}</p>}
              <Escalation scenario={scenario} outcome={result.outcome} />

              <div className="bg-card space-y-4 rounded-2xl border-2 p-6">
                <h3 className="font-display text-2xl font-bold">{scenario.genuine ? 'Why this one is safe' : 'What was going on'}</h3>
                {scenario.flags.length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label="Warning signs">
                    {scenario.flags.map((f) => {
                      const g = glossaryForFlag(f)
                      return (
                        <li key={f}>
                          {g
                            ? <Link to={`/glossary?find=${g.term}`} className="no-underline"><Badge variant="stop" className="text-base cursor-pointer hover:opacity-80">{f} <span className="font-normal opacity-75">· what is this?</span></Badge></Link>
                            : <Badge variant="stop" className="text-base">{f}</Badge>}
                        </li>
                      )
                    })}
                  </ul>
                )}
                <p className="text-lg">{scenario.analysis}</p>
                <p className="text-lg"><strong>The safe move:</strong> {scenario.safeAction}</p>
                {book && scenario.chapter && (
                  <p><Link to={`${itemPath(book)}?c=${scenario.chapter}`} className="text-link font-bold">Read more in the book</Link></p>
                )}
                {guidePath(SCENARIO_GUIDES[scenario.id]) && (
                  <p><Link to={guidePath(SCENARIO_GUIDES[scenario.id])!} className="text-link font-bold">Read the short guide</Link></p>
                )}
              </div>

              {!scenario.genuine && (
                <div className="space-y-3">
                  <h3 className="font-display text-2xl font-bold">Now practise clearing it away</h3>
                  {result.outcome === 'risky' && <p className="text-lg">In real life, if money or a code had gone, you would <Link to="/help" className="text-link font-bold">call your bank first</Link> and keep the evidence.</p>}
                  <CleanUp key={scenario.id} via={viaFor(scenario.device, scenario.channel)} />
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <Button size="lg" onClick={next}>{last ? 'See my results' : 'Next scenario'} <ArrowRight /></Button>
                <Button size="lg" variant="outline" onClick={retry}><RotateCcw /> Try this one again</Button>
                <Button size="lg" variant="ghost" onClick={toMenu}>Back to the list</Button>
              </div>
            </section>
          )
        })()}

        {!roundQueue && phase === 'summary' && (
          <section className="max-w-3xl space-y-6">
            <h2 className="font-display text-3xl font-extrabold">Your results</h2>
            {(() => {
              const vals = Object.values(firsts)
              const safe = vals.filter((r) => r === 'safe').length
              const fooled = vals.filter((r) => r === 'risky').length
              return (
                <div className="bg-card space-y-3 rounded-2xl border-2 p-6 text-lg">
                  <p><strong>{safe}</strong> of {scenarios.length} handled safely first time. <strong>{fooled}</strong> got through.</p>
                  <p>Pretend savings kept: <strong>{money(savings)}</strong> of {money(START_SAVINGS)}. Pretend losses: {money(totalLoss(results))}. Calm, unaided safe calls: <strong>{quietSafe}</strong>. Longest pause streak: <strong>{streak}</strong>. Daily pauses kept: <strong>{daily.length}</strong>{dayStreak > 1 && <> (current run: {dayStreak} days)</>}.</p>
                  <p>
                    {fooled === 0
                      ? 'You paused every time. Real messages are no harder than these.'
                      : 'Every scam in this room works on someone, every day. The habit that beats them all is the same: Don’t give. Don’t click. Verify.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 border-t-2 pt-3">
                    {medal && (
                      <span className="bg-pause rounded-full px-4 py-1.5 text-base font-black text-primary" title={MEDAL_INFO[medal].text}>🏅 {MEDAL_INFO[medal].name}</span>
                    )}
                    {rounds.length > 0 && <span className="bg-secondary rounded-full px-4 py-1.5 text-base font-semibold">Rapid rounds: {rounds.length} · best {bestScore}/10</span>}
                    {lastWrong.length > 0 && (
                      <span className="text-muted-foreground text-base">Last round, the tricky ones:{' '}
                        {lastWrong.map((id) => scenarioById(id)).filter(Boolean).map((s, n) => (
                          <button key={s!.id} type="button" onClick={() => start(s!.id)} className="text-link font-bold underline cursor-pointer">{n > 0 && ', '}{s!.title}</button>
                        ))}
                      </span>
                    )}
                  </div>
                  {medal && <p className="text-muted-foreground text-base italic">{MEDAL_INFO[medal].text}</p>}
                </div>
              )
            })()}
            <ul className="space-y-2">
              {scenarios.map((s) => {
                const r = results[s.id]
                return (
                  <li key={s.id} className="bg-card flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3">
                    <span className="font-semibold">{s.title}</span>
                    <Badge variant={r?.outcome === 'risky' ? 'stop' : r?.outcome === 'ok' ? 'pause' : 'go'}>{r?.outcome === 'risky' ? 'Fooled' : r?.outcome === 'ok' ? 'Fine' : 'Safe'}</Badge>
                  </li>
                )
              })}
            </ul>
            <div className="flex flex-wrap gap-3 no-print">
              <Button size="lg" onClick={resetAll}><RotateCcw /> Play again</Button>
              <Button size="lg" variant="outline" onClick={() => window.print()}><Printer /> Print my results</Button>
              {book && <Button asChild size="lg" variant="outline"><Link to={`${itemPath(book)}?c=practice-lab-scam-or-safe`}>Read the practice lab</Link></Button>}
              <Button asChild size="lg" variant="outline"><Link to="/check">Check a real message</Link></Button>
              <Button asChild size="lg" variant="ghost"><Link to="/glossary">Learn the names of the tricks</Link></Button>
              <Button asChild size="lg" variant="ghost"><Link to="/help">Where to get help</Link></Button>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
