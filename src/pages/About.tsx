import { Link } from 'react-router'
import { useTitle } from '@/lib/useTitle'
import { siteConfig } from '@/site.config'

export default function About() {
  useTitle('About this site')
  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-black sm:text-5xl">About this site</h1>
      <section className="space-y-3 text-lg">
        <p>{siteConfig.name} is a free library for people who want to stay safe from scams, and for the families who worry about them. It was written by {siteConfig.author}.</p>
        <p>It collects short, plain-English material in several forms, so you can learn the way that suits you: watch a video, read a comic, or work through a book a chapter at a time.</p>
        <p>The site does not ask for your name or email, does not use advertising, and does not track what you read. Your text size and where you stopped reading are stored only in your own browser.</p>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-extrabold">Making it easier to read</h2>
        <ul className="list-disc space-y-2 pl-6 text-lg">
          <li>Use the three <strong>A</strong> buttons at the top of the page to make all text larger.</li>
          <li><strong>High contrast</strong> switches to black on white with heavier outlines.</li>
          <li>In a comic, use the Back and Next buttons, the left and right arrow keys, or swipe.</li>
          <li><strong>Read aloud</strong> speaks books, stories and the block-and-report steps, if your device supports it.</li>
          <li>Handouts have a Print button. A printed page on the fridge is a good reminder.</li>
          <li>The Pause Room has optional sound; a mute button and a Text-only mode are always on the page itself.</li>
          <li>The <Link to="/glossary" className="text-link font-bold">Scam dictionary</Link> names each trick in plain words — nothing there requires perfect spelling or tech language.</li>
        </ul>
      </section>
      <p><Link to="/library" className="text-link text-lg font-bold">Browse the library</Link></p>
    </div>
  )
}
