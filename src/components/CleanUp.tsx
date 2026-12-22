import { useState } from 'react'
import { Link } from 'react-router'
import { Check } from 'lucide-react'
import { channelById, type Via } from '@/lib/cleanup'
import { cn } from '@/lib/utils'

/** A tickable list of what to do with a scam. Ticks are not saved. */
export function CleanUp({ via, detailed = false }: { via: Via; detailed?: boolean }) {
  const channel = channelById(via)!
  const [done, setDone] = useState<string[]>([])
  const toggle = (k: string) => setDone((d) => (d.includes(k) ? d.filter((x) => x !== k) : [...d, k]))
  const count = channel.steps.filter((s) => done.includes(`${via}:${s.title}`)).length

  return (
    <div className="space-y-3">
      <ol className="space-y-3">
        {channel.steps.map((s, i) => {
          const k = `${via}:${s.title}`
          const on = done.includes(k)
          return (
            <li key={k} className={cn('bg-card rounded-xl border-2 p-4', on && 'border-go bg-go-soft')}>
              <button type="button" aria-pressed={on} onClick={() => toggle(k)} className="flex w-full cursor-pointer items-start gap-4 text-left">
                <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-full font-bold', on ? 'bg-go text-white' : 'bg-primary text-primary-foreground')}>
                  {on ? <Check className="size-6" /> : i + 1}
                </span>
                <span>
                  <span className="block text-lg font-bold">{s.title}</span>
                  <span className="block">{s.text}</span>
                </span>
              </button>
              {detailed && s.how && (
                <ul className="mt-3 ml-14 list-disc space-y-1.5 pl-5">
                  {s.how.map((h) => <li key={h}>{h}</li>)}
                </ul>
              )}
            </li>
          )
        })}
      </ol>
      <p className="font-semibold" role="status">
        {count === channel.steps.length ? 'All done. Well handled.' : `${count} of ${channel.steps.length} done. Tap a step to tick it.`}
      </p>
      {!detailed && <p><Link to={`/report?via=${via}`} className="text-link font-bold">Show me which buttons to press</Link></p>}
    </div>
  )
}
