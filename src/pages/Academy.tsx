import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, BookOpen, Check, ChevronDown, Download, GraduationCap, Printer } from 'lucide-react'
import { pathways, type Lesson } from '@/modules/data'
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

export default function Academy() {
  useTitle('Safety Academy')
  const [done, setDone] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  useEffect(() => setDone(getProgress().completedLessons), [])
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
