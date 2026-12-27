import { Link } from 'react-router'
import { Helplines } from '@/components/Helplines'
import { useTitle } from '@/lib/useTitle'
import { siteConfig } from '@/site.config'

const HOUR = [
  ['Minutes 0 to 5', 'Call your bank’s hotline, using the number on the back of your card. Say: “I have been scammed, money has left my account, I need the kill-switch activated now.”'],
  ['Minutes 5 to 15', 'From a different, trusted device, change the passwords for the affected account and for your email.'],
  ['Minutes 15 to 30', `Call ${siteConfig.helplines[0].number} and make a police report online or at a Neighbourhood Police Post. Keep screenshots and records.`],
  ['Minutes 30 to 60', 'Tell one person you trust. A second pair of eyes catches the steps that panic skips.'],
  ['After the first hour', 'Watch for a follow-up scam, check other accounts that used the same password, and let yourself stop replaying it.'],
]

export default function Help() {
  useTitle('Get help')
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <header className="max-w-3xl space-y-3">
        <h1 className="font-display text-4xl font-black sm:text-5xl">If something has already happened</h1>
        <p className="text-lg">The first hour decides how much can be recovered. Speed beats shame. Scammers are professionals, and being fooled does not mean you are foolish.</p>
      </header>

      <section aria-labelledby="who-h" className="space-y-4">
        <h2 id="who-h" className="font-display text-3xl font-extrabold">Who to call</h2>
        <p className="max-w-2xl">The steps below were written for Singapore. Elsewhere, the “kill-switch” and “Neighbourhood Police Post” may not exist: ask your bank to freeze your account, and report to your local police.</p>
        <Helplines />
        <p className="text-muted-foreground max-w-2xl">Check these numbers on the official websites before you rely on them.</p>
      </section>

      <section aria-labelledby="hour-h" className="max-w-3xl space-y-4">
        <h2 id="hour-h" className="font-display text-3xl font-extrabold">The first hour</h2>
        <ol className="space-y-3">
          {HOUR.map(([when, what]) => (
            <li key={when} className="bg-card rounded-xl border-2 border-l-8 border-l-primary p-5">
              <p className="font-display text-lg font-bold">{when}</p>
              <p className="mt-1 text-lg">{what}</p>
            </li>
          ))}
        </ol>
      </section>

      <p className="max-w-3xl text-lg">
        Nothing lost, and you only want to get rid of it? <Link to="/report" className="text-link font-bold">Report, block and delete it</Link>. You can also <Link to="/card" className="text-link font-bold">make a fridge card</Link> with the people to call.
      </p>

      <section aria-labelledby="follow-h" className="bg-pause-soft max-w-3xl space-y-3 rounded-xl border-2 border-pause p-6">
        <h2 id="follow-h" className="font-display text-2xl font-extrabold">Expect a second scam</h2>
        <p className="text-lg">After a first scam, people often get a call from a “police officer” or “bank officer” offering to recover the money for a fee. Anyone who contacts you offering to recover lost money is a scammer. Real recovery goes through your bank and the Police, and neither will ever ask you to pay a fee or share a code.</p>
      </section>

      <section aria-labelledby="loved-h" className="max-w-3xl space-y-3">
        <h2 id="loved-h" className="font-display text-3xl font-extrabold">If it happened to someone you love</h2>
        <p className="text-lg">Your first words matter more than your first advice. Do not start with “how could you fall for that”. Start with: <em>“Thank you for telling me. This is not your fault. Let us fix what we can, right now.”</em> Then take over the practical steps together, so they are not alone with the phone calls and forms.</p>
      </section>
    </div>
  )
}
