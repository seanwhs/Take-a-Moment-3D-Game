import { guidePath } from '@/lib/guides'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Copy, Globe, Mail, MessageCircle, MessageSquare, Phone, Store } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CleanUp } from '@/components/CleanUp'
import { ReadAloud } from '@/components/ReadAloud'
import { CHANNELS, channelById, type Via } from '@/lib/cleanup'
import { siteConfig } from '@/site.config'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'

const ICONS: Record<Via, typeof Mail> = { text: MessageSquare, email: Mail, chat: MessageCircle, call: Phone, social: Store, web: Globe }

const NOTES = [
  ['when', 'Date and time'],
  ['who', 'Number, email address or account name'],
  ['claim', 'Who they said they were'],
  ['ask', 'What they asked you to do'],
  ['lost', 'Money or details given (or “none”)'],
] as const

/** A few lines to copy into a report. Held in memory only. */
function ReportNotes({ channel }: { channel: string }) {
  const [v, setV] = useState<Record<string, string>>({})
  const [status, setStatus] = useState('')
  const text = [`Suspected scam by ${channel.toLowerCase()}`, ...NOTES.map(([k, label]) => `${label}: ${v[k] || '-'}`)].join('\n')
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setStatus('Copied. Paste it into your report.') }
    catch { setStatus('Copying is blocked on this device. Please write the details down.') }
  }
  return (
    <section aria-labelledby="notes-h" className="bg-card space-y-4 rounded-2xl border-2 p-6">
      <h2 id="notes-h" className="font-display text-2xl font-extrabold">Notes for your report</h2>
      <p>Fill in what you know. Nothing is saved or sent. Never write a password, PIN or one-time code here.</p>
      {NOTES.map(([k, label]) => (
        <div key={k}>
          <label htmlFor={`n-${k}`} className="mb-1 block font-bold">{label}</label>
          <Input id={`n-${k}`} value={v[k] ?? ''} onChange={(e) => { setV({ ...v, [k]: e.target.value }); setStatus('') }} />
        </div>
      ))}
      <Button onClick={copy}><Copy /> Copy my notes</Button>
      <p role="status" className="font-semibold">{status}</p>
    </section>
  )
}

export default function Report() {
  useTitle('Report, block and delete')
  const [params, setParams] = useSearchParams()
  const channel = channelById(params.get('via'))
  const [helpline] = siteConfig.helplines

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <header className="max-w-3xl space-y-3">
        <h1 className="font-display text-4xl font-black sm:text-5xl">Report, block and delete</h1>
        <p className="text-lg">You spotted a scam. Now close the door on it, and help protect the next person. How did it reach you?</p>
      </header>

      <p className="bg-stop-soft border-stop max-w-3xl rounded-xl border-2 p-4 text-lg">
        <strong>Did you pay, share a code or password, or install an app?</strong> Do not start here.{' '}
        <Link to="/help" className="text-link font-bold">Call your bank and follow the first-hour steps</Link>, and do not delete anything yet.
      </p>

      {guidePath('if-you-think-you-have-been-scammed') && (
        <p className="max-w-3xl text-lg"><Link to={guidePath('if-you-think-you-have-been-scammed')!} className="text-link font-bold">Read: If you think you have been scammed</Link></p>
      )}

      <div role="group" aria-label="How the scam reached you" className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]">
        {CHANNELS.map((c) => {
          const Icon = ICONS[c.id]
          const on = channel?.id === c.id
          return (
            <button key={c.id} type="button" aria-pressed={on} onClick={() => setParams({ via: c.id }, { replace: true })}
              className={cn('flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border-2 p-4 text-left font-bold', on ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:border-primary')}>
              <Icon aria-hidden className="size-7 shrink-0" /> {c.short}
            </button>
          )
        })}
      </div>

      {channel && (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <section aria-labelledby="steps-h" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="steps-h" className="font-display text-3xl font-extrabold">{channel.label}</h2>
              <ReadAloud targetId="steps-text" resetKey={channel.id} />
            </div>
            <div id="steps-text"><CleanUp key={channel.id} via={channel.id} detailed /></div>
            <p className="text-muted-foreground">Button names can differ between phones and app versions. If you cannot find one, ask someone you trust.</p>
          </section>
          <ReportNotes key={channel.id} channel={channel.short} />
        </div>
      )}

      <section aria-labelledby="where-h" className="bg-pause-soft border-pause max-w-3xl space-y-3 rounded-xl border-2 p-6 text-lg">
        <h2 id="where-h" className="font-display text-2xl font-extrabold">Where reports go in Singapore</h2>
        <p>A ScamShield report helps block scams for others. <strong>It is not a police report.</strong> If you lost money or gave away personal details, <a href={siteConfig.policeReportUrl} target="_blank" rel="noreferrer" className="text-link font-bold">lodge a police report</a> as well.</p>
        <p>Not sure? Call the {helpline.name} on <a href={`tel:${helpline.tel}`} className="text-link font-bold">{helpline.number}</a>.</p>
        <p>Outside Singapore? <Link to="/help?to=overseas" className="text-link font-bold">See reporting contacts for other countries</Link>.</p>
      </section>
    </div>
  )
}
