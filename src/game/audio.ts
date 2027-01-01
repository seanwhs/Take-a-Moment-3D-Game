/**
 * Tiny procedural sound engine for The Pause Room.
 * Everything is synthesised with the Web Audio API — no audio files, nothing downloaded.
 * Sounds are gentle and short: this site is for older, sometimes anxious readers.
 * The context is only created after a real user gesture, honouring autoplay rules.
 */

export type SoundName =
  | 'tap'
  | 'ring-landline'
  | 'buzz-phone'
  | 'ping-laptop'
  | 'safe'
  | 'ok'
  | 'risky'
  | 'coin'
  | 'bell'
  | 'chime-up'
  | 'round-right'
  | 'round-wrong'
  | 'pour'
  | 'page'
  | 'purr'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let enabled = true
let ringTimer: number | null = null

function ensure(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = 0.5
      master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

/** Call from any click/keydown once, so later sounds are allowed to play. */
export function unlockAudio() {
  ensure()
}

export function setSoundEnabled(on: boolean) {
  enabled = on
  if (!on) stopRing()
}

function tone(freq: number, at: number, dur: number, type: OscillatorType, peak: number, slideTo?: number) {
  const c = ctx
  const m = master
  if (!c || !m) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, at)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), at + dur)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(peak, at + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  o.connect(g).connect(m)
  o.start(at)
  o.stop(at + dur + 0.05)
}

function noiseBurst(at: number, dur: number, peak: number, freq = 3000) {
  const c = ctx
  const m = master
  if (!c || !m) return
  const len = Math.max(1, Math.floor(c.sampleRate * dur))
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = freq
  const g = c.createGain()
  g.gain.setValueAtTime(peak, at)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  src.connect(f).connect(g).connect(m)
  src.start(at)
}

/** One pattern per sound name. All short (< 1.2 s) except the looping ring. */
function playOnce(name: Exclude<SoundName, 'ring-landline'>) {
  const c = ensure()
  if (!c || !enabled) return
  const t = c.currentTime + 0.005
  switch (name) {
    case 'tap':
      tone(880, t, 0.05, 'sine', 0.12, 660)
      break
    case 'buzz-phone': // two soft vibrations of a phone on a table
      tone(132, t, 0.12, 'sawtooth', 0.10, 118)
      tone(132, t + 0.2, 0.12, 'sawtooth', 0.10, 118)
      break
    case 'ping-laptop': // friendly message chime, up-then-down
      tone(988, t, 0.16, 'triangle', 0.16)
      tone(1319, t + 0.09, 0.28, 'triangle', 0.14)
      break
    case 'safe': // rising two-note “well done”
      tone(523, t, 0.22, 'triangle', 0.18)
      tone(784, t + 0.14, 0.4, 'triangle', 0.18)
      break
    case 'ok': // single neutral note
      tone(587, t, 0.3, 'triangle', 0.15)
      break
    case 'risky': // low, unhurried warning — never harsh
      tone(311, t, 0.4, 'triangle', 0.18, 233)
      tone(233, t + 0.22, 0.55, 'triangle', 0.16, 196)
      break
    case 'coin': // pretend money leaving the jar: sparkle downward
      noiseBurst(t, 0.12, 0.10, 5200)
      tone(1568, t, 0.10, 'sine', 0.12, 988)
      tone(1047, t + 0.09, 0.14, 'sine', 0.10, 659)
      noiseBurst(t + 0.18, 0.2, 0.06, 2600)
      break
    case 'bell': // a calm bell to start a breathing pause
      tone(660, t, 0.9, 'sine', 0.18)
      tone(1320, t, 0.5, 'sine', 0.05)
      break
    case 'chime-up': // small celebration (summary screen)
      ;[523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.13, 0.5, 'triangle', 0.14))
      break
    case 'round-right': // quiet woodblock tick — a good call in the rapid round
      tone(1047, t, 0.07, 'triangle', 0.12)
      tone(1319, t + 0.06, 0.09, 'triangle', 0.07)
      break
    case 'round-wrong': // low and soft, never blaming
      tone(392, t, 0.22, 'sine', 0.14, 330)
      break
    case 'pour': // the tea: a warm breath of sound for the breathing pause
      noiseBurst(t, 0.5, 0.05, 900)
      tone(659, t + 0.1, 0.4, 'sine', 0.06, 587)
      break
    case 'page': // turning to the next card
      noiseBurst(t, 0.14, 0.05, 2200)
      break
    case 'purr': // Milo answers a greeting: three low, warm pulses
      tone(96, t, 0.16, 'triangle', 0.10, 88)
      tone(92, t + 0.22, 0.16, 'triangle', 0.09, 84)
      tone(90, t + 0.44, 0.22, 'triangle', 0.09, 80)
      break
  }
}

/** Fire-and-forget sound. Safe to call anywhere; no-op while muted. */
export function play(name: SoundName) {
  if (!enabled) return
  if (name === 'ring-landline') {
    startRing()
    return
  }
  playOnce(name as Exclude<SoundName, 'ring-landline'>)
}

/** The landline rings gently in a loop until answered or the player moves on. */
function startRing() {
  const c = ensure()
  if (!c || !enabled || ringTimer !== null) return
  const ringPattern = () => {
    const cc = ctx
    if (!cc || !enabled) return stopRing()
    const t = cc.currentTime + 0.001
    for (const at of [t, t + 0.12]) tone(440, at, 0.09, 'square', 0.045)
    for (const at of [t, t + 0.12]) tone(480, at, 0.09, 'square', 0.04)
  }
  ringPattern()
  ringTimer = window.setInterval(ringPattern, 1100)
  window.setTimeout(stopRing, 9000) // never ring for more than a few seconds
}

export function stopRing() {
  if (ringTimer !== null) {
    clearInterval(ringTimer)
    ringTimer = null
  }
}
