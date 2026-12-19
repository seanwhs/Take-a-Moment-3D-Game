import { Ban, MousePointerClick, ShieldCheck } from 'lucide-react'
import { siteConfig } from '@/site.config'

const STYLES = [
  { bg: 'bg-stop text-white', Icon: Ban },
  { bg: 'bg-pause text-primary', Icon: MousePointerClick },
  { bg: 'bg-go text-white', Icon: ShieldCheck },
]

/** The central rule as three signal bands: stop, pause, go. */
export function RuleBands() {
  return (
    <ul className="grid gap-3" aria-label="The three-part rule">
      {siteConfig.rule.map((r, i) => {
        const { bg, Icon } = STYLES[i]
        return (
          <li key={r.word} className={`${bg} grid items-center gap-x-8 gap-y-2 rounded-2xl px-6 py-6 sm:px-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:py-8`}>
            <p className="font-display flex items-center gap-4 text-4xl leading-none font-black tracking-tight sm:text-6xl">
              <Icon aria-hidden className="size-9 shrink-0 sm:size-12" />
              {r.word}
            </p>
            <p className="text-lg leading-snug font-medium">{r.detail}</p>
          </li>
        )
      })}
    </ul>
  )
}
