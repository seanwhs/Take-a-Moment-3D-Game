import { Link } from 'react-router'
import { siteConfig } from '@/site.config'

/** The safe order, shown at the foot of every page. */
export function OrderReminder() {
  const { emergency, policeReportUrl } = siteConfig
  return (
    <aside aria-label="What to do with a scam message" className="no-print mx-auto mt-12 max-w-6xl px-4 sm:px-6">
      <div className="bg-pause-soft border-pause space-y-2 rounded-xl border-2 p-5">
        <p className="font-display text-xl font-extrabold">Report, block, then delete. Never delete first.</p>
        <p>Take screenshots before anything is removed. You may block before reporting, as long as you delete last. If police are investigating, keep everything until the officer says you may delete it.</p>
        <p>
          Lost money or shared private details? Call your bank now, then <a href={policeReportUrl} target="_blank" rel="noreferrer" className="text-link font-bold">lodge a police report</a>. Urgent? Call <a href={`tel:${emergency.tel}`} className="text-link font-bold">{emergency.number}</a>.{' '}
          <Link to="/report" className="text-link font-bold">Show me the steps</Link>
        </p>
      </div>
    </aside>
  )
}
