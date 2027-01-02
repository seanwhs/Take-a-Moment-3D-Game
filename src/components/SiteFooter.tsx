import { Link } from 'react-router'
import { Phone } from 'lucide-react'
import { siteConfig } from '@/site.config'
import { Logo } from '@/components/Logo'

export function SiteFooter() {
  const h = siteConfig.helplines[0]
  return (
    <footer className="no-print bg-primary text-primary-foreground mt-20">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.3fr_1fr]">
        <div className="space-y-3">
          <div className="[&_a]:text-primary-foreground"><Logo /></div>
          <p className="max-w-md text-base opacity-90">
            Free to read, share and print. Nothing here asks for your name, your number or any money.
          </p>
          <p className="text-sm opacity-80">Written by {siteConfig.author}.</p>
        </div>
        <div className="space-y-3">
          <p className="font-display text-lg font-bold">Not sure about a message or call?</p>
          <a href={`tel:${h.tel}`} className="bg-pause text-primary inline-flex min-h-12 items-center gap-2 rounded-lg px-5 font-bold no-underline">
            <Phone className="size-5" /> Call {h.name}: {h.number}
          </a>
          <p className="text-sm opacity-80">Singapore number. <Link to="/help?to=overseas" className="underline">Outside Singapore?</Link></p>
          <p className="text-sm opacity-80">
            <Link to="/help" className="underline">More ways to get help</Link>
            {' · '}
            <Link to="/glossary" className="underline">Scam dictionary</Link>
            {' · '}
            <Link to="/card" className="underline">Fridge card</Link>
            {' · '}
            <Link to="/offline" className="underline">Works offline</Link>
            {' · '}
            <Link to="/about" className="underline">About this site</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
