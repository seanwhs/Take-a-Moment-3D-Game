import { useState } from 'react'
import { Link } from 'react-router'
import { Check as CheckIcon, Flag, Phone, RotateCcw, X } from 'lucide-react'
import { CleanUp } from '@/components/CleanUp'
import { CHANNELS, type Via } from '@/lib/cleanup'
import { ReadAloud } from '@/components/ReadAloud'
import { Button } from '@/components/ui/button'
import { items, itemPath } from '@/lib/library'
import { siteConfig } from '@/site.config'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'

const FLAGS = [
  'Was it unexpected?',
  'Does it create urgency?',
  'Does it ask for money, a code or personal information?',
  'Does it give you a link or phone number you do not already know?',
  'Does it make you feel frightened, excited or pressured?',
]

const STEPS = [
  ['Pause', 'Put the phone down for one minute. The sender’s deadline is not your deadline.'],
  ['Name it', 'Say what it wants: a code, a password, a click, a transfer, a secret.'],
  ['Leave the message', 'Do not use its link, its phone number or its reply button.'],
  ['Go to a trusted door', 'Use your bank’s app, the number on your card, or a contact already saved in your phone.'],
  ['Ask', '“I received a message asking me to do this. Did your organisation send it?”'],
  ['Decide', 'If it is genuine, follow what the official channel tells you. If not, report it, block the sender and delete it.'],
]

type Answer = boolean | undefined

export default function Check() {
  useTitle('Check a message')
  const [answers, setAnswers] = useState<Answer[]>(FLAGS.map(() => undefined))
  const [via, setVia] = useState<Via>('text')
  const answered = answers.filter((a) => a !== undefined).length
  const flags = answers.filter(Boolean).length
  const hotline = siteConfig.helplines[0]
  const book = items.find((i) => i.kind === 'book' && i.chapters?.some((c) => c.id === 'the-verify-routine'))

  const set = (i: number, v: boolean) => setAnswers((a) => a.map((x, n) => (n === i ? v : x)))

  const asks = answers[2] === true
  const result =
    asks && flags === 1
      ? { tone: 'stop', title: 'Stop. It asks for something valuable.', text: 'Do not send money, a code or personal details. Verify through a door you chose yourself.' }
      : flags >= 2
      ? { tone: 'stop', title: `${flags} flags. Do not act.`, text: 'Two or more flags together make a pattern. Do not click, do not call back, do not send anything. Verify through a door you chose yourself.' }
      : flags === 1
        ? { tone: 'pause', title: '1 flag. Pause first.', text: 'One flag can be a coincidence, so check before you do anything the message asks.' }
        : { tone: 'go', title: 'No flags so far.', text: 'If anything still feels off, trust that feeling and use a trusted door before you act.' }

  const toneClass = { stop: 'border-stop bg-stop-soft', pause: 'border-pause bg-pause-soft', go: 'border-go bg-go-soft' }[result.tone]

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-black sm:text-5xl">Check a message</h1>
      <p className="mt-3 max-w-2xl text-lg">
        Think of the message, call or email you are unsure about. Answer each question with Yes or No. Nothing you choose here is saved or sent.
      </p>

      <div className="mt-6">
        <label htmlFor="via" className="mb-2 block text-lg font-bold">How did it reach you?</label>
        <select id="via" value={via} onChange={(e) => setVia(e.target.value as Via)} className="bg-card border-input min-h-14 w-full max-w-md rounded-lg border-2 px-3 text-lg">
          {CHANNELS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <ol className="space-y-4">
          {FLAGS.map((q, i) => (
            <li key={q}>
              <div role="group" aria-labelledby={`q${i}`} className="bg-card rounded-xl border-2 p-5">
                <p id={`q${i}`} className="text-lg font-bold">{q}</p>
                <div className="mt-3 flex gap-3">
                  {[true, false].map((v) => {
                    const on = answers[i] === v
                    return (
                      <button
                        key={String(v)}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set(i, v)}
                        className={cn(
                          'flex min-h-14 flex-1 items-center justify-center gap-2 rounded-lg border-2 text-lg font-bold transition-colors cursor-pointer',
                          on ? (v ? 'border-stop bg-stop text-white' : 'border-go bg-go text-white') : 'border-input bg-card hover:bg-accent',
                        )}
                      >
                        {on && (v ? <Flag className="size-5" /> : <CheckIcon className="size-5" />)}
                        {v ? 'Yes' : 'No'}
                      </button>
                    )
                  })}
                </div>
              </div>
            </li>
          ))}
        </ol>

        <aside className="space-y-5" aria-live="polite">
          {answered === 0 ? (
            <div className="bg-card rounded-xl border-2 border-dashed p-6 text-lg">Your result will appear here.</div>
          ) : (
            <div id="check-result" className={cn('space-y-3 rounded-xl border-2 p-6', toneClass)}>
              <p className="font-display text-3xl font-extrabold">{result.title}</p>
              <p className="text-lg">{result.text}</p>
              {answered < FLAGS.length && <p className="text-muted-foreground font-medium">{FLAGS.length - answered} more to answer.</p>}
            </div>
          )}

          {answered > 0 && <ReadAloud targetId="check-result" resetKey={result.title} />}

          {flags > 0 && (
            <div className="bg-card space-y-4 rounded-xl border-2 p-6">
              <h2 className="font-display text-2xl font-extrabold">What to do now</h2>
              <ol className="space-y-3">
                {STEPS.map(([name, text], n) => (
                  <li key={name} className="flex gap-3">
                    <span aria-hidden className="bg-primary text-primary-foreground grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold">{n + 1}</span>
                    <span><strong>{name}.</strong> {text}</span>
                  </li>
                ))}
              </ol>
              <a href={`tel:${hotline.tel}`} className="bg-pause text-primary inline-flex min-h-12 items-center gap-2 rounded-lg px-5 font-bold no-underline">
                <Phone className="size-5" /> Ask {hotline.name}: {hotline.number}
              </a>
              {book && (
                <p><Link to={`${itemPath(book)}?c=the-verify-routine`} className="text-link font-bold">Read the full Verify Routine</Link></p>
              )}
            </div>
          )}

          {flags >= 2 && (
            <div className="bg-card space-y-4 rounded-xl border-2 p-6">
              <h2 className="font-display text-2xl font-extrabold">Then clear it away</h2>
              <p>If money or a code has already gone, <Link to="/help" className="text-link font-bold">get help first</Link> and delete nothing.</p>
              <CleanUp key={via} via={via} />
            </div>
          )}

          {answered > 0 && (
            <Button variant="outline" onClick={() => setAnswers(FLAGS.map(() => undefined))}><RotateCcw /> Start again</Button>
          )}
          {answered === 0 && <p className="text-muted-foreground flex items-center gap-2"><X className="size-4" /> This is a guide, not a guarantee. When in doubt, verify.</p>}
        </aside>
      </div>
    </div>
  )
}
