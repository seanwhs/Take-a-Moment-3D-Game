import { Link } from 'react-router'
import { useTitle } from '@/lib/useTitle'
import { siteConfig } from '@/site.config'

const sections: [string, string][] = [
  [
    'Mission',
    'AI Playbooks is a free, open-source learning hub that takes beginners to experts from "what is this?" to a small, measurable pilot. It pairs step-by-step animated lessons with industry and department playbooks, cheatsheets, labs, games, quizzes and deep dives.',
  ],
  [
    'Author',
    'Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries, he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.',
  ],
  [
    'Licensing',
    'This project is released under the MIT License (see LICENSE). Third-party packages keep their own licenses; the README lists them.',
  ],
  [
    'Safety and responsible use',
    'All lab data is synthetic. The content is educational and is not medical, legal, financial or employment advice. Check regulated use cases with a qualified professional, and never paste real personal or confidential data into a lab.',
  ],
  ['Privacy', 'The site has no login, backend or tracking.'],
]

export default function About() {
  useTitle(`About ${siteConfig.name}`)

  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-black sm:text-5xl">
        About {siteConfig.name}
      </h1>

      <div className="space-y-8">
        {sections.map(([heading, body]) => (
          <section key={heading} className="space-y-3">
            <h2 className="font-display text-2xl font-extrabold">{heading}</h2>
            <p className="text-lg leading-relaxed">{body}</p>
          </section>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-extrabold">Making it easier to read</h2>
        <ul className="list-disc space-y-2 pl-6 text-lg">
          <li>Use the three <strong>A</strong> buttons at the top of the page to make all text larger.</li>
          <li><strong>High contrast</strong> switches to black on white with heavier outlines.</li>
          <li>In a comic, use the Back and Next buttons, the left and right arrow keys, or swipe.</li>
          <li><strong>Read aloud</strong> speaks books, stories and the block-and-report steps, if your device supports it.</li>
          <li>Handouts have a Print button. A printed page on the fridge is a good reminder.</li>
          <li>The Pause Room has optional sound; a mute button and a Text-only mode are always on the page itself.</li>
          <li>
            The <Link to="/glossary" className="text-link font-bold">Scam dictionary</Link> names each trick in plain words — nothing there requires perfect spelling or tech language.
          </li>
        </ul>
      </section>

      <p>
        <Link to="/library" className="text-link text-lg font-bold">
          Browse the library
        </Link>
      </p>
    </div>
  )
}
