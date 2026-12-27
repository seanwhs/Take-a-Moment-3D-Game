import { Phone, ExternalLink, Siren } from 'lucide-react'
import { siteConfig } from '@/site.config'

export function Helplines() {
  return (
    <div className="space-y-4">
      <p className="font-display text-xl font-bold">Singapore scam contacts</p>
      <ul className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(15rem,1fr))]">
        {siteConfig.helplines.map((h) => (
          <li key={h.name} className="bg-card flex flex-col gap-2 rounded-xl border-2 p-5">
            <p className="font-display text-lg font-bold">{h.name}</p>
            {h.number && (
              <a href={`tel:${h.tel}`} className="text-link inline-flex items-center gap-2 text-2xl font-extrabold">
                <Phone className="size-6" /> {h.number}
              </a>
            )}
            <p className="text-muted-foreground">{h.note}</p>
            <a href={h.site} target="_blank" rel="noreferrer" className="text-link mt-auto inline-flex items-center gap-1.5 font-semibold">
              Official website <ExternalLink className="size-4" /><span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="bg-stop-soft flex flex-wrap items-center gap-3 rounded-xl border-2 border-stop p-4 font-semibold">
        <Siren className="text-stop size-6" />
        {siteConfig.emergency.label}:
        <a href={`tel:${siteConfig.emergency.tel}`} className="text-stop text-2xl font-extrabold">{siteConfig.emergency.number}</a>
      </p>
      <div id="overseas" className="bg-card scroll-mt-28 space-y-2 rounded-xl border-2 p-5">
        <p className="font-display text-xl font-bold">Outside Singapore?</p>
        <ul className="space-y-1">
          {siteConfig.overseas.map((o) => (
            <li key={o.country}>
              <strong>{o.country}:</strong>{' '}
              {o.url ? <a href={o.url} target="_blank" rel="noreferrer" className="text-link font-semibold">{o.text}</a> : o.text}
            </li>
          ))}
        </ul>
        <p><strong>Anywhere else:</strong> contact your bank first, then your local police.</p>
      </div>
    </div>
  )
}
