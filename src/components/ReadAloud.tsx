import { useEffect, useState } from 'react'
import { Square, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

/** Reads the text of an element aloud using the device's own voice. Hidden if the browser can't. */
export function ReadAloud({ targetId, resetKey }: { targetId: string; resetKey?: string }) {
  const [speaking, setSpeaking] = useState(false)

  // Stop when the page or chapter changes.
  useEffect(() => () => { if (supported) window.speechSynthesis.cancel(); setSpeaking(false) }, [resetKey])

  if (!supported) return null

  const stop = () => { window.speechSynthesis.cancel(); setSpeaking(false) }
  const start = () => {
    const text = document.getElementById(targetId)?.innerText ?? ''
    // Short pieces: some browsers stop part-way through one very long utterance.
    const parts = text.split(/(?<=[.!?])\s+|\n+/).map((t) => t.trim()).filter(Boolean)
    if (!parts.length) return
    window.speechSynthesis.cancel()
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p)
      u.lang = 'en-SG'
      u.rate = 0.9
      if (i === parts.length - 1) u.onend = () => setSpeaking(false)
      window.speechSynthesis.speak(u)
    })
    setSpeaking(true)
  }

  return (
    <Button variant="outline" size="sm" className="no-print" onClick={speaking ? stop : start}>
      {speaking ? <><Square /> Stop reading</> : <><Volume2 /> Read aloud</>}
    </Button>
  )
}
