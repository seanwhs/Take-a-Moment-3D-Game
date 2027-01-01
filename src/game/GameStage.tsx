import { Component, lazy, Suspense, type ReactNode } from 'react'
import type { Device } from './types'

const Scene = lazy(() => import('./Scene'))

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export interface StageProps {
  device: Device | null
  lit: number
  litTone: 'amber' | 'red'
  savingsRatio: number
  threat: boolean
  reduceMotion: boolean
  low: boolean
  onDevice: (d: Device) => void
  onFail: () => void
  /** Minutes from midnight for the room's own clock; null keeps wall time. */
  minutes: number | null
  showLabels: boolean
  dailyDone: boolean
  dateLabel: string
  onTea: () => void
  canPet: boolean
  onPet: () => void
}

/** The 3D room. If WebGL is missing or fails, the game carries on in text-only mode. */
export function GameStage({ onFail, ...scene }: StageProps) {
  return (
    <Boundary fallback={<FailNotice onFail={onFail} />}>
      <Suspense fallback={<div className="grid h-full place-items-center text-lg font-semibold" role="status">Setting up the room…</div>}>
        <Scene {...scene} />
      </Suspense>
    </Boundary>
  )
}

function FailNotice({ onFail }: { onFail: () => void }) {
  // Switch to text-only after the first render so the player is never stuck.
  queueMicrotask(onFail)
  return <div className="grid h-full place-items-center p-6 text-center text-lg">The 3D room could not start on this device. Switching to text-only mode.</div>
}
