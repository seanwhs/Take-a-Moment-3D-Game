import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Download, FileUp, Gamepad2, GraduationCap, RotateCcw, ShieldCheck, Shapes, Timer } from 'lucide-react'
import { achievements } from '@/modules/data'
import { freshProgress, getProgress, lastDays, metricValue, type Progress } from '@/modules/progress'
import { scenarios } from '@/game/scenarios'
import { scenarioById } from '@/game/scenarios'
import { topicFreshness } from '@/lib/revive'
import { useGame } from '@/game/store'
import { glossary, glossaryForFlag } from '@/lib/glossary'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'

/** Every local key this site writes — a backup is the whole reader, not half. */
const BACKUP_KEYS = ['tam-v2-progress', 'tam:game:results', 'tam:game:firsts', 'tam:game:attempts', 'tam:game:settings', 'tam:game:daily', 'tam:game:rounds', 'tam:game:cat', 'tam:prefs']

export default function ProgressPage() {
  useTitle('My Progress')
  const [p, setP] = useState<Progress>(freshProgress)
  useEffect(() => setP(getProgress()), [])
  const safe = p.attempts.filter((a) => a.safe).length
  const rate = p.attempts.length ? Math.round((safe / p.attempts.length) * 100) : 0
  const days = lastDays(p, 14)
  const maxDay = Math.max(1, ...days.map((d) => d.total))
  function bestStreak() {
    let best = 0, cur = 0
    for (const a of p.attempts) { cur = a.safe ? cur + 1 : 0; if (cur > best) best = cur }
    return best
  }
  const fileRef = useRef<HTMLInputElement>(null)
  const [backupNote, setBackupNote] = useState('')

  function exportData() {
    const data: Record<string, unknown> = {}
    for (const k of BACKUP_KEYS) { const v = localStorage.getItem(k); if (v !== null) { try { data[k] = JSON.parse(v) } catch { data[k] = v } } }
    const blob = new Blob([JSON.stringify({ app: 'take-a-moment', exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'take-a-moment-backup.json'
    a.click()
    URL.revokeObjectURL(url)
    setBackupNote('Backup saved to your downloads. It contains only your own practice records — keep the file the way you keep anything personal.')
  }
  function importBackup(file: File) {
    const rd = new FileReader()
    rd.onload = () => {
      try {
        const obj = JSON.parse(String(rd.result)) as { app?: string; data?: Record<string, unknown> }
        if (obj.app !== 'take-a-moment' || !obj.data || typeof obj.data !== 'object') throw new Error('shape')
        for (const [k, v] of Object.entries(obj.data)) {
          if (!/^tam/.test(k)) continue
          if (typeof v === 'string') localStorage.setItem(k, v)
          else localStorage.setItem(k, JSON.stringify(v))
        }
        location.reload()
      } catch {
        setBackupNote('That file does not look like a Take a Moment backup, so nothing was changed.')
      }
    }
    rd.readAsText(file)
  }
  function reset() {
    if (confirm('Clear all Take a Moment learning progress on this device? This cannot be undone.')) {
      localStorage.removeItem('tam-v2-progress')
      setP(freshProgress())
    }
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm font-bold uppercase tracking-wide text-link">Your learning journey</p>
      <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">My Progress</h1>
      <p className="mt-4 max-w-2xl text-xl text-muted-foreground">See what you have practised and celebrate the habits you are building. Your progress is stored locally on this device.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Metric icon={<Gamepad2 />} label="Scenarios completed" value={p.attempts.length} />
        <Metric icon={<ShieldCheck />} label="Safer-choice rate" value={rate} suffix="%" />
        <Metric icon={<GraduationCap />} label="Lessons completed" value={p.completedLessons.length} />
      </div>

      <section className="mt-8 rounded-2xl border-2 bg-card p-6">
        <h2 className="text-2xl font-bold">Practising over the last two weeks</h2>
        <p className="mt-1 text-muted-foreground">Bars show days you practised. Green is a safer choice; red is a try worth repeating — both are how the habit gets built.</p>
        <div className="mt-5 flex items-end gap-1.5" aria-hidden>
          {days.map((d) => (
            <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
              <div className="bg-secondary flex h-28 w-full items-end justify-center overflow-hidden rounded">
                {d.total > 0 && (
                  <div className="flex w-full flex-col justify-end" style={{ height: `${Math.max(6, (d.total / maxDay) * 100)}%` }} title={`${d.safe} safer · ${d.total - d.safe} to revisit`}>
                    {d.total > d.safe && <div className="bg-stop/70 w-full" style={{ height: `${((d.total - d.safe) / d.total) * 100}%` }} />}
                    <div className="bg-go w-full" style={{ height: `${(d.safe / d.total) * 100}%` }} />
                  </div>
                )}
              </div>
              <span className="text-muted-foreground text-[11px] font-semibold">{d.label}</span>
            </div>
          ))}
        </div>
        <p className="text-muted-foreground mt-4 flex items-center gap-2 font-semibold text-lg"><Timer className="size-5" /> Best streak of safer choices: {bestStreak()}</p>
        <p className="text-muted-foreground mt-1 text-lg">Daily pauses kept: <strong className="text-foreground">{new Set(p.daily ?? []).size}</strong> — one short scenario a day is how the reflex stays awake.</p>
        {(p.roundsPlayed ?? 0) > 0 && <p className="text-muted-foreground mt-1 text-lg">Rapid rounds: <strong className="text-foreground">{p.roundsPlayed}</strong> · best <strong className="text-foreground">{p.roundsBest}/10</strong> — ten quick “scam or safe” calls in the Pause Room.</p>}
        {(() => {
          const weekAgo = Date.now() - 7 * 864e5
          const inWeek = p.attempts.filter((a) => new Date(a.date).getTime() >= weekAgo)
          const weekDays = new Set(inWeek.map((a) => new Date(a.date).toDateString())).size
          const roomsPlayed = getProgress().attempts.filter((a) => a.source === 'pause-room').map((a) => a.scenarioId)
          const roomsLeft = new Set(scenarios.map((sc) => sc.id)).size - new Set(roomsPlayed).size
          const roomP = JSON.parse(localStorage.getItem('tam:game:results') || '{}') as Record<string, unknown>
          const roomsDone = Object.keys(roomP).length
          const next = inWeek.length === 0
            ? <Link className="text-link font-bold underline" to="/play">Start with today’s pause →</Link>
            : roomsDone === 0
              ? <Link className="text-link font-bold underline" to="/play">Open the Pause Room for your first message →</Link>
              : !(p.roundsPlayed ?? 0)
                ? <>Try a <Link className="text-link font-bold underline" to="/play?round=1">rapid round</Link> — ten snap calls, about two minutes.</>
                : (p.roundsBest ?? 0) < 9
                  ? <>Another <Link className="text-link font-bold underline" to="/play?round=1">rapid round</Link> to sharpen: nine out of ten earns the owl.</>
                  : roomsLeft > 0
                    ? <><strong>{roomsLeft}</strong> rooms still unplayed — <Link className="text-link font-bold underline" to="/play">the shelf is waiting.</Link></>
                    : <>The room is fully walked. <Link className="text-link font-bold underline" to="/check">Test the message checker</Link> or revisit a tricky one.</>
          return (
            <div className="bg-secondary/60 mt-4 rounded-xl border-2 p-4 text-lg">
              <p className="font-bold">This week: {inWeek.length} choice{inWeek.length === 1 ? '' : 's'} across {weekDays} day{weekDays === 1 ? '' : 's'}.</p>
              <p className="text-muted-foreground mt-1">Next small step: {next}</p>
            </div>
          )
        })()}
      </section>

      <CoverageGrid />

      <MemoryCare />

      <MasteryPanel />

      <section className="mt-8">
        <h2 className="text-2xl font-bold">Achievements</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {achievements.map((a) => {
            const v = Math.min(metricValue(a, p), a.goal)
            const yes = v >= a.goal
            return (
              <div key={a.id} className={cn('rounded-xl border-2 p-4', yes ? 'bg-go-soft' : 'bg-card')}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl" aria-hidden>{a.icon}</span>
                  <div>
                    <p className="font-bold">{a.title}</p>
                    <p className="text-sm text-muted-foreground">{a.description}</p>
                  </div>
                </div>
                <div className="mt-3" role="progressbar" aria-valuemin={0} aria-valuemax={a.goal} aria-valuenow={v} aria-label={a.title}>
                  <div className="bg-secondary h-2 rounded-full"><div className={cn('h-2 rounded-full', yes ? 'bg-go' : 'bg-pause')} style={{ width: `${(v / a.goal) * 100}%` }} /></div>
                </div>
                <p className="text-muted-foreground mt-2 text-sm font-semibold">{yes ? 'Unlocked' : v === 0 ? 'Not started' : `So far: ${v} of ${a.goal}`}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border bg-card p-6">
        <h2 className="text-2xl font-bold">Practice history</h2>
        {p.attempts.length ? (
          <>
            <p className="mt-2 text-muted-foreground">{safe} safer choices across {p.attempts.length} recorded attempts — in the Pause Room ({p.attempts.filter((a) => a.source === 'pause-room').length}) and practice mode ({p.attempts.filter((a) => a.source !== 'pause-room').length}).</p>
            <ul className="mt-4 space-y-2">
              {[...p.attempts].reverse().slice(0, 14).map((a, i) => (
                <li key={`${a.scenarioId}-${a.date}-${i}`} className="flex flex-wrap items-center justify-between gap-3 border-b py-2 last:border-b-0">
                  <span className="font-semibold">{a.label ?? a.scenarioId.replaceAll('-', ' ')}</span>
                  <span className="text-muted-foreground flex items-center gap-2 text-sm">
                    {a.source === 'pause-room'
                      ? <span className="bg-secondary inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold"><Shapes className="size-3.5" /> Pause Room</span>
                      : <span className="bg-secondary inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold">Practice mode</span>}
                    <span className={a.safe ? 'text-go font-bold' : 'text-stop font-bold'}>{a.safe ? 'Safer choice' : 'Try again'}</span>
                    · {new Date(a.date).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-2 text-muted-foreground">No practice yet. The Pause Room is a gentle place to start — or try Practice mode for quick screens.</p>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/play" className="text-link font-bold underline">Open The Pause Room →</Link>
          <Link to="/practice" className="text-link font-bold underline">Try Practice mode →</Link>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button onClick={exportData} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground"><Download size={16} /> Back up my progress</button>
        <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-bold"><FileUp size={16} /> Restore from backup</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) importBackup(f); e.target.value = '' }} />
        <button onClick={reset} className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-bold"><RotateCcw size={16} /> Reset progress</button>
      </div>
      {backupNote && <p aria-live="polite" className="text-muted-foreground mt-3 text-base">{backupNote}</p>}
    </div>
  )
}


/**
 * Which named tricks beat you, and which you now beat back. Built from Pause Room
 * first-flag outcomes — deliberately kind: topics needing work come with the exact
 * room that practises them and the dictionary page that names them.
 */
/**
 * Coverage map of the whole Pause Room shelf: one tile per room, coloured by
 * your latest outcome, dotted edge for the genuine ones (the room practises
 * calm, not just fear). Click any tile to sit in it again.
 */

/**
 * The spacing effect, shown honestly: which named tricks are still warm in the
 * body, and which the calendar says are due for a five-minute revive.
 */
function MemoryCare() {
  const { attempts } = useGame()
  const fresh = topicFreshness(attempts, scenarios)
  if (attempts.length === 0) return null
  const counts = { warm: 0, settling: 0, fading: 0, revive: 0, unmet: 0 } as Record<string, number>
  for (const f of fresh) counts[f.status]++
  const need = fresh.filter((f) => f.status === 'revive' || f.status === 'fading')
  const badge = (st: string) => st === 'warm' ? 'border-go bg-go-soft text-go' : st === 'settling' ? 'border-pause bg-pause-soft text-primary' : st === 'fading' ? 'border-stop/50 bg-stop-soft text-stop' : 'border-stop bg-stop text-white'
  return (
    <section className="mt-8 rounded-2xl border-2 bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-bold">Memory care</h2>
        <p className="text-muted-foreground font-semibold">{counts.warm} warm · {counts.settling} settling · {counts.fading} fading · {counts.revive} due to revive</p>
      </div>
      <p className="text-muted-foreground mt-1 text-lg">What a lesson is worth is a function of what you did after it. These clocks run on your own first-answers: green means recent, and the rest get older kindly — a fading trick is not a failure, it is a five-minute appointment.</p>
      {need.length > 0 ? (
        <>
          <ul className="mt-4 flex flex-wrap gap-2">
            {need.slice(0, 8).map((f) => (
              <li key={f.id}>
                <Link to={`/glossary?find=${encodeURIComponent(f.term)}`} className={cn('rounded-full border-2 px-3 py-1 text-base font-bold no-underline', badge(f.status))}>
                  {f.term} · {f.staleDays}d {!f.lastSafe && '· last one slipped'}
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/play?revive=1" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground no-underline">Start a revive round <ArrowRight size={16} /></Link>
        </>
      ) : (
        <p className="mt-4 text-lg">Nothing is overdue — the clocks are all young. A revive round will appear here the day a trick starts fading.</p>
      )}
    </section>
  )
}

function CoverageGrid() {
  const { results: roomResults } = useGame()
  const sorted = [...scenarios].sort((a, b) => a.order - b.order)
  const played = sorted.filter((sc) => roomResults[sc.id]).length
  return (
    <section className="mt-8 rounded-2xl border-2 bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-bold">The whole shelf</h2>
        <p className="text-muted-foreground font-semibold">{played} of {sorted.length} rooms visited</p>
      </div>
      <p className="text-muted-foreground mt-1 text-lg">Green is safe, amber is “fine but there is a better move”, red is the one worth replaying; dotted edges are the genuine messages that teach what “nothing to fear” looks like.</p>
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Pause Room coverage">
        {sorted.map((sc) => {
          const r = roomResults[sc.id]
          const tone = sc.genuine ? 'ring-2 ring-link ring-offset-1 bg-card' : r ? (r.outcome === 'risky' ? 'bg-stop' : r.outcome === 'ok' ? 'bg-pause' : 'bg-go') : 'bg-secondary'
          return (
            <li key={sc.id}>
              <Link to={`/play?s=${sc.id}`} title={`${sc.title}${sc.genuine ? ' — genuine message' : ''}${r ? ` · your latest: ${r.outcome}` : ' — not played yet'}`} aria-label={`${sc.title}${r ? ' — played, last answer ' + r.outcome : ' — not played'}`} className={cn('inline-block size-6 rounded-md border transition-transform hover:scale-125', sc.genuine && !r && 'border-dashed', tone)} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function MasteryPanel() {
  const { results: roomResults, firsts } = useGame()
  const played = Object.keys(roomResults)
  const rows = (() => {
    const byTopic = new Map<string, { term: string; seen: number; safeFirst: number; riskyFirst: number; room: string }>()
    for (const [id, r] of Object.entries(roomResults)) {
      const s = scenarioById(id)
      if (!s) continue
      const g = s.flags[0] ? glossaryForFlag(s.flags[0]) : undefined
      const key = s.genuine ? 'calm' : g?.id ?? 'other'
      if (!byTopic.has(key)) byTopic.set(key, { term: s.genuine ? 'Recognising the genuine' : (g?.term ?? 'General patterns'), seen: 0, safeFirst: 0, riskyFirst: 0, room: s.id })
      const cur = byTopic.get(key)!
      cur.seen++
      const first = (firsts as Record<string, string>)[id] ?? r.outcome
      if (first === 'safe') cur.safeFirst++
      if (first === 'risky') cur.riskyFirst++
    }
    return [...byTopic.entries()].filter(([, v]) => v.seen >= 1).sort((a, b) => b[1].seen - a[1].seen)
  })()
  const steady = rows.filter(([, v]) => v.riskyFirst === 0 && v.seen >= 2)
  const work = rows.filter(([, v]) => v.riskyFirst > 0)
  if (played.length === 0) return null
  return (
    <section className="mt-8 rounded-2xl border-2 bg-card p-6">
      <h2 className="font-display text-2xl font-bold">Which tricks are yours now?</h2>
      <p className="text-muted-foreground mt-1 text-lg">From your Pause Room first answers — the honest record, not the retries. Topics you beat twice with no slips rise to the green side; anything that got through once waits in the other, with its exact room attached.</p>
      {steady.length > 0 && (
        <div className="mt-4">
          <p className="font-bold text-go">Steady on these:</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {steady.map(([id, v]) => (
              <li key={id}>
                <Link to={id === 'calm' ? '/play' : `/glossary?find=${encodeURIComponent(v.term)}`} className="bg-go-soft border-go inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 font-semibold no-underline">
                  <ShieldCheck className="size-4" /> {v.term} · {v.safeFirst}/{v.seen}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {work.length > 0 && (
        <div className="mt-4">
          <p className="font-bold">Still practising (which is practice working, not failing):</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {work.map(([id, v]) => (
              <li key={id} className="bg-pause-soft border-pause inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 font-semibold">
                {v.term} — {v.riskyFirst} of {v.seen} got through
                {scenarioById(v.room) && (
                  <> · <Link className="text-link underline" to={`/play?s=${v.room}`}>room it again</Link></>
                )}
                {id !== 'calm' && glossary.some((g) => g.id === id) && (
                  <> · <Link className="text-link underline" to={`/glossary?find=${encodeURIComponent(glossary.find((g) => g.id === id)!.term)}`}>name it</Link></>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {steady.length === 0 && work.length === 0 && (
        <p className="text-muted-foreground mt-3 text-lg">Play a few rooms and this panel learns which categories stand up under pressure.</p>
      )}
    </section>
  )
}

function Metric({ icon, label, value, suffix }: { icon: ReactNode; label: string; value: number; suffix?: string }) {
  return (
    <div className="rounded-2xl border-2 bg-card p-5">
      <div className="flex items-center gap-2 text-muted-foreground">{icon}<span className="text-sm font-semibold">{label}</span></div>
      <p className="mt-3 text-4xl font-black tabular-nums">{value}{suffix}</p>
    </div>
  )
}
