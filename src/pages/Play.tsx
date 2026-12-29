import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { guidePath, SCENARIO_GUIDES } from '@/lib/guides'
import { glossaryForFlag } from '@/lib/glossary'
import { ArrowRight, CalendarCheck, Check, CircleAlert, CircleCheck, Lightbulb, Phone, PhoneCall, Laptop, Printer, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { CleanUp } from '@/components/CleanUp'
import { viaFor } from '@/lib/cleanup'
import { ReadAloud } from '@/components/ReadAloud'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { GameStage, hasWebGL } from '@/game/GameStage'
import { scenarioById, scenarios } from '@/game/scenarios'
import { bestPauseStreak, savingsOf, totalLoss, unpromptedSafe, useGame } from '@/game/store'
import { dailyStreak, dayKey, pickDaily } from '@/game/daily'
import { START_SAVINGS, STAGES, flatChoices, type Choice, type Device, type Outcome, type Scenario } from '@/game/types'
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

export default function Play() {
  useTitle('The Pause Room')
  const { phase, scenarioId, results, hintShown, settings, attempts, daily, start, open, choose, retry, next, toMenu, resetAll, showHint, setSetting, markDaily, firsts } = useGame()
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
    if (params.get('daily')) { const d = pickDaily(scenarios); if (d) start(d.id) }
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
  useEffect(() => { if (phase !== 'message') { setTurn(undefined); setPaused(false) } }, [phase, scenarioId])
  const shuffled = useMemo(() => {
    const list = [...(turn?.choices ?? scenario?.choices ?? [])]
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[list[i], list[j]] = [list[j], list[i]]
    }
    return list
  }, [scenario, turn, phase])

  useEffect(() => { panel.current?.focus({ preventScroll: true }) }, [phase, scenarioId])

  const stage = useMemo(() => {
    if (phase !== 'result' || !scenario || !result) return { lit: 0, tone: 'amber' as const, threat: false }
    if (scenario.genuine) return { lit: 0, tone: 'amber' as const, threat: false }
    return result.outcome === 'risky'
      ? { lit: scenario.reach, tone: 'red' as const, threat: true }
      : { lit: 2, tone: 'amber' as const, threat: false }
  }, [phase, scenario, result])

  const arriveDevice = phase === 'arrive' && scenario ? scenario.device : null
  const sceneMinutes = scenario && phase !== 'menu' && phase !== 'summary' ? minutesOf(scenario.time) : null
  const done = scenarios.filter((s) => results[s.id]).length
  const streak = bestPauseStreak(attempts)
  const quietSafe = unpromptedSafe(firsts, attempts)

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
    if (c.then) { setTurn(c.then); setPaused(false); return }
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
        {phase === 'menu' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl font-extrabold">Choose a scenario</h2>
                <p className="text-muted-foreground mt-1 text-lg">{done} of {scenarios.length} finished. Start anywhere. {quietSafe > 0 && <span className="font-semibold">{quietSafe} handled calmly and unaided.</span>}</p>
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

        {phase === 'arrive' && scenario && (() => {
          const { arrive, action, Icon } = DEVICE_COPY[scenario.device]
          return (
            <section className="bg-card max-w-2xl space-y-4 rounded-2xl border-2 p-6 sm:p-8">
              <p className="text-muted-foreground text-lg font-semibold">{scenario.time} · {scenario.title}</p>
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
            <div id="game-message"><DeviceMock s={turn ? { ...scenario, message: turn.message } : scenario} /></div>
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
              {hintShown ? (
                <p className="bg-pause-soft rounded-xl border-2 border-pause p-4 text-lg"><strong>Hint:</strong> {scenario.hint} Remember: {siteConfig.rule.map((r) => r.word).join(' ')}</p>
              ) : (
                <Button variant="secondary" onClick={() => { unlockAudio(); play('tap'); showHint() }}><Lightbulb /> Give me a hint</Button>
              )}
            </div>
          </section>
        )}

        {phase === 'result' && scenario && result && (() => {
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

        {phase === 'summary' && (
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
