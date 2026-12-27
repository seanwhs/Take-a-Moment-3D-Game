import { useEffect, useState } from 'react'
import { Printer, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { siteConfig } from '@/site.config'
import { useTitle } from '@/lib/useTitle'

const KEY = 'tam:card'
const FIELDS = [
  ['name1', 'Someone I trust'],
  ['phone1', 'Their phone number'],
  ['name2', 'A second person'],
  ['phone2', 'Their phone number'],
  ['bank', 'My bank’s hotline (on the back of my card)'],
] as const

function load(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} }
}

function Line({ label, value }: { label: string; value?: string }) {
  return (
    <p className="flex flex-wrap items-end gap-2">
      <span className="font-semibold">{label}:</span>
      <span className="min-w-32 flex-1 border-b-2 border-black">{value || '\u00a0'}</span>
    </p>
  )
}

export default function FridgeCard() {
  useTitle('My fridge card')
  const [v, setV] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* private mode */ } }, [v])
  const [helpline, police] = siteConfig.helplines

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
      <div className="no-print space-y-4">
        <h1 className="font-display text-4xl font-black sm:text-5xl">My fridge card</h1>
        <p className="text-lg">Make a card to keep by the phone or on the fridge. What you type stays in this browser only. The printed help numbers are for Singapore.</p>
        {FIELDS.map(([k, label]) => (
          <div key={k}>
            <label htmlFor={k} className="mb-1 block font-bold">{label}</label>
            <Input id={k} type={k.startsWith('name') ? 'text' : 'tel'} value={v[k] ?? ''} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
          </div>
        ))}
        <p className="bg-pause-soft border-pause rounded-xl border-2 p-4">
          <strong>Family safe word:</strong> agree one together, face to face. Write it on the printed card by hand only if the card stays private. Never type it or send it in a message.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" onClick={() => window.print()}><Printer /> Print the card</Button>
          <Button size="lg" variant="outline" onClick={() => setV({})}><Trash2 /> Clear the card</Button>
        </div>
      </div>

      <section aria-label="Card preview" className="space-y-4 rounded-2xl border-4 border-black bg-white p-6 text-black">
        <p className="font-display text-3xl font-black">Before I do anything, I take a moment.</p>
        <ul className="font-display space-y-1 text-2xl font-bold">
          {siteConfig.rule.map((r) => <li key={r.word}>{r.word}</li>)}
        </ul>
        <p className="text-lg">If money is involved, I wait and ask someone first. Then I report, block and delete.</p>
        <div className="space-y-3 border-t-2 border-black pt-4 text-lg">
          <Line label="Call" value={v.name1} />
          <Line label="Number" value={v.phone1} />
          <Line label="Or call" value={v.name2} />
          <Line label="Number" value={v.phone2} />
          <Line label="My bank" value={v.bank} />
          <Line label="Safe word" />
        </div>
        <p className="border-t-2 border-black pt-4 text-lg font-bold">
          Singapore scam contacts<br />
          {helpline.name}: {helpline.number}<br />{police.name}: {police.number}<br />In danger: {siteConfig.emergency.number}
        </p>
      </section>
    </div>
  )
}
