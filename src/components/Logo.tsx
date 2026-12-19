import { Link } from 'react-router'
import { siteConfig } from '@/site.config'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-3 no-underline ${className}`} aria-label={`${siteConfig.name}, home`}>
      <span aria-hidden className="grid h-10 w-10 shrink-0 gap-[3px] rounded-lg bg-primary p-[7px]">
        <span className="rounded-full bg-[#e5483a]" />
        <span className="rounded-full bg-pause" />
        <span className="rounded-full bg-[#2fa36b]" />
      </span>
      <span className="font-display text-xl leading-none font-bold">{siteConfig.name}</span>
    </Link>
  )
}
