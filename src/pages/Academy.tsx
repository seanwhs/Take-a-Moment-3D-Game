import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, BookOpen, Check, ChevronDown, Download, GraduationCap, Printer, Stamp } from 'lucide-react'
import { pathways, type Lesson, type Pathway, type QuizQ } from '@/modules/data'
import { Button } from '@/components/ui/button'
import { getProgress, updateProgress } from '@/modules/progress'
import { downloadCheatSheet, openCheatSheet } from '@/lib/cheatsheets'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'

const lessonKey = (courseId: string, lesson: Lesson) => `${courseId}:${lesson.title}`

function LessonCard({ lesson, index, isDone, onComplete }: {
  lesson: Lesson
  index: number
  isDone: boolean
  onComplete: () => void
}) {
  const [open, setOpen] = useState(index === 0 && !isDone)
  return (
    <details className={cn('rounded-xl border-2 bg-card', isDone ? 'border-go' : 'border-input')} open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary className="flex flex-wrap items-center gap-3 p-4 cursor-pointer select-none rounded-xl hover:bg-accent transition-colors">
        <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-full text-lg font-black', isDone ? 'bg-go text-white' : 'bg-secondary')}>
          {isDone ? <Check className="size-5" /> : index + 1}
        </span>
        <span className="min-w-0 grow">
          <span className="block text-xl font-bold">{lesson.title}</span>
          <span className="block text-sm text-muted-foreground">{lesson.minutes} min read{isDone ? ' · completed' : ''}</span>
        </span>
        <span className={cn('inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-base font-bold', open ? 'border-primary text-primary' : isDone ? 'border-go text-go' : 'border-primary text-primary')}>
          {open ? 'Close lesson' : isDone ? 'Read again' : 'Read this lesson'}
          <ChevronDown aria-hidden className={cn('size-5 transition-transform', open && 'rotate-180')} />
        </span>
      </summary>
      <div className="space-y-4 border-t-2 px-5 pb-5 pt-4">
        {lesson.read.map((para, i) => <p key={i} className="text-lg leading-relaxed">{para}</p>)}
        <div className="bg-secondary rounded-xl p-4">
          <p className="font-bold uppercase tracking-wide text-sm">Remember</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-lg">{lesson.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {lesson.try && <Link to={lesson.try.to} className="inline-flex items-center gap-1.5 text-lg font-bold text-link underline underline-offset-4">{lesson.try.label} <ArrowRight size={17} /></Link>}
          <span className="grow" />
          <button
            type="button"
            disabled={isDone}
            onClick={onComplete}
            className={cn('rounded-lg px-4 py-2 text-lg font-bold', isDone ? 'bg-go-soft text-go cursor-default' : 'bg-primary text-primary-foreground hover:opacity-90')}
          >
            {isDone ? 'Completed' : 'Mark lesson complete'}
          </button>
        </div>
      </div>
    </details>
  )
}


/**
 * Retrieval practice: a short check after the module, answered from memory
 * (research on older learners is blunt about this — recalling beats rereading).
 * A pass marks the module and unlocks a printable certificate of the finished habit.
 */
function ModuleQuiz({ course, passed, onPass }: { course: Pathway; passed: boolean; onPass: () => void }) {
  const [i, setI] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const [done, setDone] = useState(false)
  const [name, setName] = useState('')
  const cert = useRef<HTMLDivElement>(null)
  const total = course.quiz.length
  const q: QuizQ = course.quiz[Math.min(i, total - 1)]

  function pick(n: number) {
    if (chosen !== null) return
    setChosen(n)
    if (n === q.a) setRight((r) => r + 1)
  }
  function advance() {
    setChosen(null)
    if (i + 1 >= total) {
      const score = right
      setDone(true)
      if (score >= Math.ceil(total * 0.75)) onPass()
    } else setI(i + 1)
  }
  function printCert() {
    const el = cert.current
    if (!el) return
    el.classList.add('cert-print')
    document.body.classList.add('printing-cert')
    const cleanup = () => { el.classList.remove('cert-print'); document.body.classList.remove('printing-cert'); window.removeEventListener('afterprint', cleanup) }
    window.addEventListener('afterprint', cleanup)
    window.print()
  }

  const passedAlready = passed
  if (done || passedAlready) {
    const score = right
    return (
      <div className="rounded-2xl border-2 border-go bg-go-soft p-6 space-y-4">
        <h4 className="font-display flex items-center gap-2 text-2xl font-extrabold text-go"><Check className="size-6" /> Module check {passedAlready && score === 0 ? 'already earned' : `complete — ${score} of ${total}`} </h4>
        <p className="text-lg">Retrieval works like a muscle: this check is the last rep. A short lapse is not failure — the “why” line next to every question is the lesson finishing itself.</p>
        <div className="rounded-xl border-2 bg-card p-5">
          <label className="block font-bold" htmlFor="cert-name">Name on the certificate (optional)</label>
          <input id="cert-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="A Take a Moment reader" className="mt-2 w-full max-w-sm rounded-lg border-2 bg-background px-3 py-2 text-lg" />
          <button type="button" onClick={printCert} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground"><Printer size={17} /> Print certificate</button>
        </div>
        <div ref={cert} className="cert-card bg-card rounded-2xl border-4 border-primary p-8 text-center">
          <Stamp className="mx-auto size-8 text-primary" aria-hidden />
          <p className="font-display mt-2 text-3xl font-black">Take a Moment</p>
          <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest">Certificate of a habit kept</p>
          <p className="font-display mt-4 text-2xl font-extrabold">{name.trim() || 'A Take a Moment reader'}</p>
          <p className="mt-2 text-lg">has completed the module</p>
          <p className="font-display text-2xl font-bold text-link">“{course.title}”</p>
          <p className="text-muted-foreground mt-2 text-base">…and can name its rules aloud: {course.summary.rules.slice(0, 2).join(' · ')}</p>
          <p className="mt-4 text-base font-semibold">{new Date().toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric' })} · the Pause Room remembers no details of this page; print and sign it yourself.</p>
        </div>
      </div>
    )
  }
  return (
    <div className="rounded-2xl border-2 border-primary bg-card p-6" aria-label="Module check">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-display text-2xl font-extrabold">Finish with five minutes of recall</h4>
        <p className="text-muted-foreground font-bold">Question {i + 1} of {total}</p>
      </div>
      <p className="mt-3 text-lg font-semibold">{q.q}</p>
      <ul className="mt-3 space-y-2">
        {q.opts.map((o, n) => (
          <li key={o}>
            <button
              type="button"
              disabled={chosen !== null}
              onClick={() => pick(n)}
              className={cn(
                'w-full rounded-xl border-2 p-3.5 text-left text-lg font-semibold cursor-pointer transition-colors',
                chosen === null && 'hover:border-primary hover:bg-accent',
                chosen !== null && n === q.a && 'border-go bg-go-soft',
                chosen !== null && chosen === n && n !== q.a && 'border-stop bg-stop-soft',
                chosen !== null && n !== q.a && chosen !== n && 'opacity-60',
              )}
            >
              {o}
            </button>
          </li>
        ))}
      </ul>
      {chosen !== null && (
        <div aria-live="polite" className={cn('mt-4 rounded-xl border-2 p-4 text-lg', chosen === q.a ? 'border-go bg-go-soft' : 'border-pause bg-pause-soft')}>
          <p className="font-bold">{chosen === q.a ? 'Yes — that is the one.' : 'An easy mistake — read this line with the right answer in mind.'}</p>
          <p className="mt-1">{q.why}</p>
          <Button className="mt-3" onClick={advance}>{i + 1 >= total ? 'See my result' : 'Next question'} <ArrowRight /></Button>
        </div>
      )}
    </div>
  )
}

export default function Academy() {
  useTitle('Safety Academy')
  const [done, setDone] = useState<string[]>([])
  const [quizPassed, setQuizPassed] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  useEffect(() => { const g = getProgress(); setDone(g.completedLessons); setQuizPassed(g.completedQuizzes ?? []) }, [])
  const course = pathways.find((x) => x.id === selected)

  function complete(courseId: string, lesson: Lesson) {
    const id = lessonKey(courseId, lesson)
    const all = pathways.find((p) => p.id === courseId)!.lessons
    const nextDone = [...new Set([...done, id])]
    const courseComplete = all.every((l) => nextDone.includes(lessonKey(courseId, l)))
    const p = updateProgress((x) => ({
      ...x,
      completedLessons: nextDone,
      // the course itself closes only when every lesson has been marked
      completedCourses: courseComplete ? [...new Set([...x.completedCourses, courseId])] : x.completedCourses,
    }))
    setDone(p.completedLessons)
  }

  const minutesOf = (l: Lesson[]) => l.reduce((n, x) => n + x.minutes, 0)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm font-bold uppercase tracking-wide text-link">Learn at your pace</p>
      <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">Safety Academy</h1>
      <p className="mt-4 max-w-2xl text-xl text-muted-foreground">Six short modules, each written to be finished in one sitting and kept for life. Every module ends with a summary — and a cheat sheet you can download, print, and stick on the fridge.</p>

      {course ? (
        <section className="mt-8 space-y-6" aria-label={course.title}>
          <button className="text-link text-lg font-bold" onClick={() => setSelected(null)}>← All pathways</button>
          <div className="rounded-2xl border-2 bg-card p-6">
            <div className="flex flex-wrap items-center gap-3">
              <span aria-hidden className="grid size-12 place-items-center rounded-xl bg-secondary"><GraduationCap /></span>
              <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold">{course.level}</span>
              <span className="text-sm text-muted-foreground">{course.lessons.length} lessons · about {minutesOf(course.lessons)} minutes</span>
            </div>
            <h2 className="font-display mt-3 text-3xl font-bold">{course.title}</h2>
            <p className="mt-2 text-lg text-muted-foreground">{course.description}</p>
            {(() => {
              const n = course.lessons.filter((l) => done.includes(lessonKey(course.id, l))).length
              const pct = Math.round((n / course.lessons.length) * 100)
              return (
                <div className="mt-4">
                  <div className="h-3 w-full overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Module progress">
                    <div className={cn('h-full rounded-full transition-all', pct === 100 ? 'bg-go' : 'bg-primary')} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-muted-foreground mt-1 text-sm font-semibold">{n} of {course.lessons.length} lessons complete{pct === 100 ? ' — module finished. The summary and cheat sheet below are yours.' : ''}</p>
                </div>
              )
            })()}
          </div>

          <p className="text-muted-foreground flex items-start gap-2 text-lg"><ChevronDown aria-hidden className="text-primary mt-1 size-5 shrink-0" /><span><strong className="text-foreground">How this module works:</strong> tap a lesson’s “Read this lesson” button to open it. Read, then mark it complete. When all lessons are complete, the summary below and the downloadable cheat sheet are yours.</span></p>
          <div className="space-y-3">
            {course.lessons.map((lesson, i) => (
              <LessonCard key={lesson.title} lesson={lesson} index={i} isDone={done.includes(lessonKey(course.id, lesson))} onComplete={() => complete(course.id, lesson)} />
            ))}
          </div>

          <div className="rounded-2xl border-2 border-go bg-go-soft p-6">
            <h3 className="font-display text-2xl font-extrabold">Module summary</h3>
            <p className="mt-2 text-lg leading-relaxed">{course.summary.lead}</p>
            <ul className="mt-3 space-y-2">
              {course.summary.rules.map((r) => (
                <li key={r} className="flex items-start gap-3 text-lg"><Check aria-hidden className="text-go mt-1 size-5 shrink-0" /><span>{r}</span></li>
              ))}
            </ul>
          </div>

          <ModuleQuiz course={course} passed={quizPassed.includes(course.id)} onPass={() => {
            const p = updateProgress((x) => ({ ...x, completedQuizzes: [...new Set([...(x.completedQuizzes ?? []), course.id])] }))
            setQuizPassed(p.completedQuizzes ?? [])
          }} />

          <div className="rounded-2xl border-2 bg-card p-6">
            <h3 className="font-display text-2xl font-extrabold">Take it with you</h3>
            <p className="mt-1 text-lg text-muted-foreground">The whole module, large-print, A4, two tidy pages. “Download cheat sheet” saves a real PDF, ready to print or share. Nothing is uploaded — it is built on this device, and yours to print for family.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => downloadCheatSheet(course)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-lg font-bold text-primary-foreground hover:opacity-90"><Download /> Download cheat sheet (PDF)</button>
              <button type="button" onClick={() => { if (!openCheatSheet(course)) downloadCheatSheet(course) }} className="inline-flex items-center gap-2 rounded-lg border-2 px-5 py-3 text-lg font-bold hover:bg-accent"><Printer /> Open &amp; print</button>
            </div>
          </div>

          <div className="rounded-2xl bg-secondary p-6">
            <p className="font-display text-xl font-bold">Put it into practice</p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-lg">
              {course.practise.map((pr) => (
                <Link key={pr.to + pr.label} to={pr.to} className="inline-flex items-center gap-1.5 font-bold text-link underline underline-offset-4">{pr.label} <ArrowRight size={17} /></Link>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {pathways.map((p) => {
            const count = p.lessons.filter((l) => done.includes(lessonKey(p.id, l))).length
            return (
              <button key={p.id} onClick={() => setSelected(p.id)} className="rounded-2xl border-2 bg-card p-5 text-left transition hover:border-primary">
                <div className="flex items-start justify-between gap-3">
                  <span aria-hidden className="grid size-12 place-items-center rounded-xl bg-secondary"><GraduationCap /></span>
                  <span className="rounded-full bg-secondary px-3 py-1 text-sm">{p.level}</span>
                </div>
                <h2 className="font-display mt-4 text-xl font-bold">{p.title}</h2>
                <p className="mt-2 text-muted-foreground">{p.description}</p>
                <div className="mt-4">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary" aria-hidden>
                    <div className={cn('h-full rounded-full', count === p.lessons.length ? 'bg-go' : 'bg-primary')} style={{ width: `${Math.round((count / p.lessons.length) * 100)}%` }} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{p.lessons.length} lessons · {minutesOf(p.lessons)} min{count === p.lessons.length ? ' · complete' : ''}</span>
                    <span className="font-bold text-link">Open <ArrowRight size={14} className="inline" /></span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}

      <div className="mt-10 rounded-2xl bg-secondary p-6">
        <div className="flex items-center gap-3"><BookOpen /><h2 className="font-display text-xl font-bold">Learn in different ways</h2></div>
        <p className="mt-2 text-lg">The library of books, comics, videos and printable guides remains part of the academy. When a lesson names a trick, look it up; when it dares you, play it.</p>
        <Link to="/library" className="mt-3 inline-flex items-center gap-2 font-bold text-link">Explore the library <ArrowRight size={16} /></Link>
        <span className="mx-2">·</span>
        <Link to="/glossary" className="inline-flex items-center gap-2 font-bold text-link">Scam dictionary <ArrowRight size={16} /></Link>
      </div>
    </div>
  )
}
