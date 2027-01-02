import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { CloudOff, Download, Signal, Trash2, Wifi } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { askStorage, forgetOffline, offlineEnabled, SW_FLAG } from '@/lib/offline'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/utils'

function bytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1048576) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1048576).toFixed(1)} MB`
}

/**
 * The quiet promise of this site, written down: what it saves on the device,
 * why, and the one button that returns everything to nothing.
 */
export default function OfflinePage() {
  useTitle('Offline & storage')
  const [on, setOn] = useState(true)
  const [stat, setStat] = useState<{ items: number; bytes: number } | null>(null)
  const [was, setWas] = useState<boolean | null>(typeof navigator === 'undefined' ? null : navigator.onLine)
  const [done, setDone] = useState('')

  useEffect(() => { setOn(offlineEnabled()); void askStorage().then(setStat) }, [])
  useEffect(() => {
    const up = () => setWas(true); const down = () => setWas(false)
    window.addEventListener('online', up); window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])

  function toggle(next: boolean) {
    setOn(next)
    try { localStorage.setItem(SW_FLAG, next ? 'on' : 'off') } catch { /* private */ }
    if (!next) void forgetOffline().then(() => { setStat(null); setDone('Removed what this device had saved. Turning it back on will start collecting again as you read.') })
    else { setDone('Offline saving is on again. Pages you visit will be kept for reading without signal.') }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-sm font-bold uppercase tracking-wide text-link">For kitchens with two bars, wards, buses, villages</p>
      <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">Reading without signal</h1>
      <p className="mt-4 text-xl text-muted-foreground">
        Take a Moment is written to work after it is opened once. The guides, the whole Pause Room, the dictionary and the fridge cards live on this device, and open again on a plane, in a lift, or at 2 a.m. when the network does not cooperate. Nothing here is uploaded, and everything here can be removed at once.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border-2 bg-card p-6">
          <h2 className="font-display flex items-center gap-2 text-2xl font-bold">{was === false ? <><CloudOff className="text-stop" /> You are offline</> : <><Signal className="text-go" /> You are online</>}</h2>
          <p className="mt-2 text-lg">Pages opened before are still readable now — the site keeps the last version of every page you visited on this device. A live connection is nice; it was never required.</p>
          <p className="text-muted-foreground mt-3 text-base">Status chip in the header reflects this switch and the device network state.</p>
        </section>
        <section className="rounded-2xl border-2 bg-card p-6">
          <h2 className="font-display flex items-center gap-2 text-2xl font-bold"><Download /> Kept on this device</h2>
          {stat ? (
            <p className="mt-2 text-lg"><strong>{bytes(stat.bytes)}</strong> across {stat.items} pages, lessons, pictures and sounds — the reading, not you: no name, number or answer is stored (the practice records are separate, small text on this browser, and yours to export or erase from My Progress).</p>
          ) : (
            <p className="mt-2 text-lg">Nothing stored yet today — reading a few pages fills this quietly. {was === false && 'You can try it: every page you opened before still loads.'}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant={on ? 'default' : 'outline'} aria-pressed={on} onClick={() => toggle(!on)}>{on ? <>Keep this site for offline <Wifi /></> : <>Offline keeping is off</>}</Button>
            <Button variant="outline" onClick={() => void forgetOffline().then(() => { setStat(null); setDone('Stored pages cleared. The site will begin keeping them again as you read — nothing on this browser’s own practice records was touched.') })}><Trash2 /> Clear stored pages</Button>
          </div>
          {done && <p aria-live="polite" className="text-muted-foreground mt-3 text-base">{done}</p>}
        </section>
      </div>

      <div className="mt-8 rounded-2xl border-2 bg-secondary p-6">
        <h2 className="font-display text-xl font-bold">How to make it stick (phones)</h2>
        <p className="mt-2 text-lg">On an iPhone: Share → <em>Add to Home Screen</em>. On Android: the browser menu → <em>Install app</em> or <em>Add to Home screen</em>. The site then opens like any app, and keeps working when the bars are gone. For someone in hospital with the guide on their phone — this page is the reason it exists.</p>
        <p className="mt-3 text-lg">A kind habit: load three rooms and one guide the evening before visiting someone, so on the bus and in the ward, it is already there.</p>
        <p className={cn('mt-3 text-lg font-semibold')}>Prefer the paper? <Link to="/card" className="text-link font-bold underline">Print the fridge card</Link> · <Link to="/languages" className="text-link font-bold underline">print it in another language</Link> · <Link to="/progress" className="text-link font-bold underline">back up what you learned</Link>.</p>
      </div>

      <p className="text-muted-foreground mt-8 text-base">The small honest caveat of every offline system: the cached pages are as current as the day they were saved. Helpline numbers and procedures do change with the seasons; anything time-sensitive, the site says so, and a phone that can call 1799 and a bank card with a number on the back outrank this screen on any day.</p>
    </div>
  )
}
