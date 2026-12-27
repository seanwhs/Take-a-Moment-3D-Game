import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { guidePath, SCENARIO_GUIDES } from '@/lib/guides'
import { ArrowRight, Check, CircleAlert, CircleCheck, Lightbulb, Phone, PhoneCall, RotateCcw, Laptop } from 'lucide-react'
import { CleanUp } from '@/components/CleanUp'
import { viaFor } from '@/lib/cleanup'
import { ReadAloud } from '@/components/ReadAloud'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { GameStage, hasWebGL } from '@/game/GameStage'
import { scenarioById, scenarios } from '@/game/scenarios'
import { savingsOf, totalLoss, useGame } from '@/game/store'
import { START_SAVINGS, STAGES, flatChoices, type Choice, type Device, type Outcome, type Scenario } from '@/game/types'
import { items, itemPath } from '@/lib/library'
import { siteConfig } from '@/site.config'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'

const money = (n: number) => `S$${n.toLocaleString('en-SG')}`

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

export default function Play() {
  useTitle('The Pause Room')
  const { phase, scenarioId, results, hintShown, settings, start, open, choose, retry, next, toMenu, resetAll, showHint, setSetting, firsts } = useGame()
  const reduceMotion = useReducedMotion()
  const [webgl] = useState(hasWebGL)
  const scenario = scenarioById(scenarioId)
  const result = scenario ? results[scenario.id] : undefined
  const savings = savingsOf(results)
  const show3D = webgl && !settings.textOnly
  const book = items.find((i) => i.kind === 'book' && i.chapters?.some((c) => c.id === 'practice-lab-scam-or-safe'))
  const panel = useRef<HTMLDivElement>(null)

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
  const done = scenarios.filter((s) => results[s.id]).length

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="max-w-3xl space-y-3">
        <h1 className="font-display text-4xl font-black sm:text-5xl">The Pause Room</h1>
        <p className="text-lg">
          Practise before it is real. A message arrives, and you decide what to do. Everything here is pretend, including the money, and nothing leaves your device.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button variant={settings.textOnly ? 'default' : 'outline'} size="sm" aria-pressed={settings.textOnly} onClick={() => setSetting('textOnly', !settings.textOnly)}>
          Text-only mode
        </Button>
        {show3D && (
          <Button variant={settings.low ? 'default' : 'outline'} size="sm" aria-pressed={settings.low} onClick={() => setSetting('low', !settings.low)}>
            Low graphics
          </Button>
        )}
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
          />
        </div>
      )}

      <div className="mt-4 grid items-center gap-4 md:grid-cols-[auto_1fr]">
        <p className="bg-card rounded-xl border-2 px-4 py-2 text-lg font-bold" aria-live="polite">
          Pretend savings: <span className={cn(savings < START_SAVINGS && 'text-stop')}>{money(savings)}</span>
          <span className="text-muted-foreground text-base font-medium"> of {money(START_SAVINGS)}</span>
        </p>
        <ol className="flex flex-wrap gap-2" aria-label="The five stages of a scam">
          {STAGES.map((name, i) => {
            const on = i < stage.lit
            return (
              <li key={name} className={cn('rounded-full border-2 px-3 py-1 text-sm font-semibold', on ? (stage.tone === 'red' ? 'border-stop bg-stop text-white' : 'border-pause bg-pause text-primary') : 'bg-card')}>
                {name}{on && <span className="sr-only"> (reached)</span>}
              </li>
            )
          })}
        </ol>
      </div>

      <div ref={panel} tabIndex={-1} className="mt-8 outline-none" aria-label="Game">
        {phase === 'menu' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl font-extrabold">Choose a scenario</h2>
                <p className="text-muted-foreground mt-1 text-lg">{done} of {scenarios.length} finished. Start anywhere.</p>
              </div>
              <Button size="lg" onClick={() => { const first = scenarios.find((s) => !results[s.id]) ?? scenarios[0]; start(first.id) }}>
                {done === 0 ? 'Start the first one' : done === scenarios.length ? 'Play again' : 'Continue'} <ArrowRight />
              </Button>
            </div>
            <ul className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
              {scenarios.map((s) => {
                const r = results[s.id]
                return (
                  <li key={s.id}>
                    <button type="button" onClick={() => start(s.id)} className="bg-card hover:border-primary flex h-full w-full flex-col items-start gap-2 rounded-xl border-2 p-5 text-left cursor-pointer">
                      <span className="flex items-center gap-2">
                        <Badge variant="secondary">{s.channel}</Badge>
                        {r && <Badge variant={r.outcome === 'risky' ? 'stop' : r.outcome === 'ok' ? 'pause' : 'go'}>{r.outcome === 'risky' ? 'Fooled' : r.outcome === 'ok' ? 'Fine' : 'Safe'}</Badge>}
                      </span>
                      <span className="font-display text-xl font-bold">{s.title}</span>
                      <span className="text-link font-semibold underline underline-offset-4">{r ? 'Play it again' : 'Play'}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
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
              <div className="flex flex-wrap gap-3">
                <Button size="lg" onClick={open}><Icon /> {action}</Button>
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
              <Button variant="secondary" size="sm" aria-expanded={paused} onClick={() => setPaused(!paused)}>Take a moment</Button>
            </div>
            {paused && <p className="bg-pause-soft border-pause max-w-2xl rounded-xl border-2 p-4 text-lg" role="status">Breathe out slowly. Who contacted whom? If they came to you, check through a way you choose yourself.</p>}
            <div className="max-w-2xl space-y-3">
              <h3 className="font-display text-2xl font-bold">What do you do?</h3>
              <ul className="space-y-3">
                {shuffled.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => { if (c.then) { setTurn(c.then); setPaused(false) } else choose(c.id) }} className="bg-card hover:border-primary hover:bg-accent w-full rounded-xl border-2 p-4 text-left text-lg font-semibold transition-colors cursor-pointer">
                      {c.label}
                    </button>
                  </li>
                ))}
              </ul>
              {hintShown ? (
                <p className="bg-pause-soft rounded-xl border-2 border-pause p-4 text-lg"><strong>Hint:</strong> {scenario.hint} Remember: {siteConfig.rule.map((r) => r.word).join(' ')}</p>
              ) : (
                <Button variant="secondary" onClick={showHint}><Lightbulb /> Give me a hint</Button>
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

              <div className="bg-card space-y-4 rounded-2xl border-2 p-6">
                <h3 className="font-display text-2xl font-bold">{scenario.genuine ? 'Why this one is safe' : 'What was going on'}</h3>
                {scenario.flags.length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label="Warning signs">
                    {scenario.flags.map((f) => <li key={f}><Badge variant="stop" className="text-base">{f}</Badge></li>)}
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
                  <p>Pretend savings kept: <strong>{money(savings)}</strong> of {money(START_SAVINGS)}. Pretend losses: {money(totalLoss(results))}.</p>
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
            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={resetAll}><RotateCcw /> Play again</Button>
              {book && <Button asChild size="lg" variant="outline"><Link to={`${itemPath(book)}?c=practice-lab-scam-or-safe`}>Read the practice lab</Link></Button>}
              <Button asChild size="lg" variant="outline"><Link to="/check">Check a real message</Link></Button>
              <Button asChild size="lg" variant="ghost"><Link to="/help">Where to get help</Link></Button>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
