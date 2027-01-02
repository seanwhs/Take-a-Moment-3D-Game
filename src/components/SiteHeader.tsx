import { NavLink, Link, useLocation } from 'react-router'
import { CloudOff } from 'lucide-react'
import { Menu } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { ReadingControls } from '@/components/ReadingControls'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { KIND_META, kindsPresent } from '@/lib/library'
import { cn } from '@/lib/utils'
import { usePrefs } from '@/lib/prefs'
import { useEffect, useState } from 'react'


/** Honest little status dot: the site works offline; the chip says which mode you are in. */
function ConnectionChip() {
  const [on, setOn] = useState(() => typeof navigator === 'undefined' ? true : navigator.onLine)
  useEffect(() => {
    const up = () => setOn(true), down = () => setOn(false)
    window.addEventListener('online', up); window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])
  if (on) return null
  return (
    <span title="This page lives on your device; everything you opened before still loads." className="bg-stop-soft text-stop inline-flex items-center gap-1.5 rounded-full border-2 border-stop px-2.5 py-0.5 text-sm font-bold">
      <CloudOff aria-hidden className="size-4" /> Offline — still works
    </span>
  )
}

const links = [
  ...kindsPresent.map((k) => ({ to: `/library?kind=${KIND_META[k].param}`, label: KIND_META[k].plural })),
  { to: '/play', label: '3D Play' },
  { to: '/practice', label: 'Practice' },
  { to: '/academy', label: 'Academy' },
  { to: '/family', label: 'Family safety' },
  { to: '/progress', label: 'My progress' },
  { to: '/report', label: 'Block & report' },
  { to: '/check', label: 'Check a message' },
  { to: '/glossary', label: 'Scam dictionary' },
  { to: '/help', label: 'Get help' },
]

function navClass(active: boolean) {
  return cn(
    'inline-flex min-h-11 items-center rounded-lg px-2.5 font-semibold whitespace-nowrap no-underline hover:bg-accent',
    active && 'bg-secondary underline decoration-2 underline-offset-8',
  )
}

export function SiteHeader() {
  const { pathname, search } = useLocation()
  const [open, setOpen] = useState(false)
  // Larger text needs more room, so switch to the Menu button earlier.
  const { textSize } = usePrefs()
  const wide = textSize === 'normal'
  useEffect(() => setOpen(false), [pathname, search])
  const current = pathname + search

  return (
    <header className="no-print bg-card sticky top-0 z-40 border-b-2 border-primary">
      <ConnectionChip />
        <a href="#main" className="bg-primary text-primary-foreground sr-only z-50 rounded-lg px-4 py-3 font-semibold focus:not-sr-only focus:absolute focus:top-2 focus:left-2">
        Skip to content
      </a>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo />
        <div className={`hidden ${wide ? 'lg:block' : ''}`}><ReadingControls /></div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className={wide ? 'lg:hidden' : ''}><Menu /> Menu</Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader><SheetTitle>Menu</SheetTitle></SheetHeader>
            <nav aria-label="Main" className="flex flex-col gap-1 px-4">
              <SheetClose asChild><Link to="/" className={navClass(pathname === '/') + ' text-lg'}>Home</Link></SheetClose>
              {links.map((l) => (
                <SheetClose asChild key={l.to}>
                  <Link to={l.to} className={cn(navClass(current === l.to), 'text-lg')}>{l.label}</Link>
                </SheetClose>
              ))}
              <SheetClose asChild><Link to="/about" className={cn(navClass(pathname === '/about'), 'text-lg')}>About this site</Link></SheetClose>
            </nav>
            <div className="mt-4 border-t px-4 pt-5"><ReadingControls stacked /></div>
          </SheetContent>
        </Sheet>
      </div>
      {/* A second row, so every link stays visible without crowding the logo and text-size buttons. */}
      <nav aria-label="Main" className={`mx-auto hidden max-w-6xl flex-wrap items-center gap-1 px-4 pb-2 sm:px-6 ${wide ? 'lg:flex' : ''}`}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} className={() => navClass(current === l.to)}>{l.label}</NavLink>
        ))}
      </nav>
    </header>
  )
}
