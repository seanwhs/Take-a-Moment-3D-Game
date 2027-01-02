import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router'
import { SiteHeader } from '@/components/SiteHeader'
import { OrderReminder } from '@/components/OrderReminder'
import { SiteFooter } from '@/components/SiteFooter'
import { PrefsProvider } from '@/lib/prefs'
import Home from '@/pages/Home'
import Library from '@/pages/Library'
import ItemPage from '@/pages/ItemPage'
import Check from '@/pages/Check'
import Help from '@/pages/Help'
import Report from '@/pages/Report'
import FridgeCard from '@/pages/FridgeCard'
import Languages from '@/pages/Languages'
import Offline from '@/pages/Offline'
import Anatomy from '@/pages/Anatomy'
import About from '@/pages/About'
import NotFound from '@/pages/NotFound'
import Academy from '@/pages/Academy'
import Family from '@/pages/Family'
import ProgressPage from '@/pages/Progress'
import Practice from '@/pages/Practice'
import Glossary from '@/pages/Glossary'

// The 3D game is loaded only when someone opens it, so the rest of the site stays light.
const Play = lazy(() => import('@/pages/Play'))

/** Jump to the top when moving between pages (but not between chapters, which handle it themselves). */
function ScrollToTop() {
  const { pathname, search, key } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])
  // Links to the Help page must move even when you are already on it.
  useEffect(() => {
    if (pathname !== '/help') return
    const section = document.getElementById(new URLSearchParams(search).get('to') ?? '')
    if (section) section.scrollIntoView()
    else window.scrollTo({ top: 0 })
  }, [pathname, search, key])
  return null
}

export default function App() {
  return (
    <PrefsProvider>
      <HashRouter>
        <ScrollToTop />
        <SiteHeader />
        <p className="no-print bg-pause-soft px-4 py-2 text-center">
          This guide was written for Singapore. <Link to="/help?to=overseas" className="text-link font-bold">Contacts for other countries</Link>
        </p>
        <main id="main" tabIndex={-1} className="outline-none">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/library" element={<Library />} />
            <Route path="/read/:kind/:slug" element={<ItemPage />} />
            <Route path="/check" element={<Check />} />
            <Route path="/glossary" element={<Glossary />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/academy" element={<Academy />} />
            <Route path="/family" element={<Family />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/play" element={<Suspense fallback={<p className="p-10 text-lg" role="status">Loading the game…</p>}><Play /></Suspense>} />
            <Route path="/report" element={<Report />} />
            <Route path="/card" element={<FridgeCard />} />
            <Route path="/languages" element={<Languages />} />
            <Route path="/offline" element={<Offline />} />
            <Route path="/anatomy" element={<Anatomy />} />
            <Route path="/help" element={<Help />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <OrderReminder />
        <SiteFooter />
      </HashRouter>
    </PrefsProvider>
  )
}
