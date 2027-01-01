import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { Device } from './types'


/**
 * Little paper signs standing in the room. Drawn on a 2D canvas, so they use the
 * same fonts as the page and no network fetches — reliable on weak connections.
 */
function makeLabelTexture(text: string, tone: 'ink' | 'go' | 'stop' | 'pause') {
  const pad = 26
  const fsz = 64
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  const font = `700 ${fsz}px "Atkinson Hyperlegible Next", system-ui, sans-serif`
  ctx.font = font
  const w = Math.ceil(ctx.measureText(text).width) + pad * 2
  const h = fsz + pad * 2
  c.width = w; c.height = h
  const colors: Record<string, [string, string, string]> = {
    ink: ['rgba(251,252,253,0.94)', '#22405c', '#b6c4d0'],
    go: ['rgba(225,243,234,0.96)', '#0e5a39', '#2fa36b'],
    stop: ['rgba(252,233,230,0.96)', '#8f1f16', '#d6372b'],
    pause: ['rgba(255,243,209,0.96)', '#7a5a10', '#d99e1f'],
  }
  const [bg, fg, bd] = colors[tone]
  ctx.fillStyle = bg
  const r = h / 2
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') ctx.roundRect(0, 0, w, h, r)
  else ctx.rect(0, 0, w, h)
  ctx.fill()
  ctx.strokeStyle = bd; ctx.lineWidth = 6
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') ctx.roundRect(3, 3, w - 6, h - 6, r - 3)
  else ctx.rect(3, 3, w - 6, h - 6)
  ctx.stroke()
  ctx.font = font
  ctx.fillStyle = fg
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, w / 2, h / 2 + 4)
  const tex = new THREE.CanvasTexture(c)
  tex.anisotropy = 4
  void document.fonts?.ready.then(() => { tex.needsUpdate = true })
  return { tex, aspect: w / h }
}

function Tag({ position, text, width, tone = 'ink', facing = 0 }: { position: [number, number, number]; text: string; width?: number; tone?: 'ink' | 'go' | 'stop' | 'pause'; facing?: number }) {
  const { tex, aspect } = useMemo(() => makeLabelTexture(text, tone), [text, tone])
  const w = width ?? 0.62
  return (
    <mesh position={position} rotation-y={facing}>
      <planeGeometry args={[w, w / aspect]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  )
}

const C = {
  wall: '#e6eef3', back: '#c5d6e0', floor: '#b48f66', slab: '#7d6247', rug: '#9fb6c8',
  wood: '#8b5a3a', dark: '#1d2b3a', white: '#f3f5f6', screen: '#3a7ca8', amber: '#ffc933',
  stop: '#d6372b', pause: '#f5b82e', go: '#2fa36b', sky: '#cfe9f7',
  sofa: '#5a7e99', cushion: '#e8eef2', leaf: '#4a7c59', pot: '#c96f4a', lamp: '#f6e3b4',
  frame: '#6b4a2f', book: ['#c9382e', '#3a7ca8', '#f5b82e', '#2fa36b', '#7a5ea6'],
}

interface SceneProps {
  device: Device | null
  lit: number
  litTone: 'amber' | 'red'
  savingsRatio: number
  threat: boolean
  reduceMotion: boolean
  low: boolean
  onDevice: (d: Device) => void
  /** Minutes from midnight, taken from the scenario's own clock ("10:55 pm" → 23:55-ish). */
  minutes: number | null
  /** Paper name tags in the room: shown on the menu, hidden during play. */
  showLabels: boolean
  /** Has today's pause been kept? The wall calendar gets a green tick. */
  dailyDone: boolean
  /** e.g. "Tue 30 Dec" — the calendar's own date. */
  dateLabel: string
  /** Clicking the tea cup calls the breathing pause. */
  onTea: () => void
  /** The menu phase lets you greet the cat. */
  canPet: boolean
  onPet: () => void
}

/** 0 = dark of night, 1 = full day. Dawn 06:00–08:00, dusk 17:00–19:30. */
function daylightOf(min: number | null): number {
  const h = (min ?? new Date().getHours() * 60 + new Date().getMinutes()) / 60
  if (h >= 8 && h <= 17) return 1
  if (h >= 6 && h < 8) return (h - 6) / 2
  if (h > 17 && h <= 19.5) return 1 - (h - 17) / 2.5
  return 0
}

function useGlow(active: boolean, reduce: boolean) {
  const mat = useRef<THREE.MeshStandardMaterial>(null)
  useFrame(({ clock }) => {
    const m = mat.current
    if (!m) return
    const target = active ? (reduce ? 1.1 : 0.9 + 0.6 * Math.sin(clock.elapsedTime * 4)) : 0.08
    m.emissiveIntensity = target
  })
  return mat
}

/** Eases a value toward a new target, so lights and the jar move, never snap. */
function useEased(target: number, speed = 3.2) {
  const v = useRef(target)
  useFrame((_, dt) => {
    v.current += (target - v.current) * Math.min(1, dt * speed)
  })
  return v
}

/** Sun-soft daylight; the moonlight that replaces it is bluer and kind to the walls. */
const C_BG_DAY = new THREE.Color('#e9f0f4')
const C_BG_NIGHT = new THREE.Color('#243449')
const C_SKY_DAY = new THREE.Color('#cfe9f7')
const C_SKY_NIGHT = new THREE.Color('#131e33')
const C_SUN = new THREE.Color('#fff4de')
const C_MOON = new THREE.Color('#9db8dc')
const LERP = (a: THREE.Color, b: THREE.Color, t: number) => a.clone().lerp(b, t)

/** Scene lights + room background, eased toward the hour of the story. */
function Lights({ daylight, threat, low, reduce }: { daylight: number; threat: boolean; low: boolean; reduce: boolean }) {
  const amb = useRef<THREE.AmbientLight>(null)
  const hemisphere = useRef<THREE.HemisphereLight>(null)
  const sun = useRef<THREE.DirectionalLight>(null)
  const scene = useThree((st) => st.scene)
  const invalidate = useThree((st) => st.invalidate)
  const bg = useRef(new THREE.Color('#e9f0f4'))
  scene.background = bg.current
  const d = daylight * (threat ? 0.55 : 1)
  // reduced motion frames only redraw on demand — set the targets outright instead of easing
  useEffect(() => {
    if (!reduce) return
    if (amb.current) amb.current.intensity = 0.42 + 0.55 * d
    if (hemisphere.current) hemisphere.current.intensity = 0.3 + 0.62 * d
    if (sun.current) {
      sun.current.intensity = 0.12 + 1.3 * d
      sun.current.color.copy(LERP(C_MOON, C_SUN, d))
    }
    bg.current.copy(LERP(C_BG_NIGHT, C_BG_DAY, d))
    invalidate()
  }, [d, reduce, invalidate])
  useFrame((_, dt) => {
    if (reduce) return
    const k = Math.min(1, dt * 2.4)
    if (amb.current) amb.current.intensity += (0.42 + 0.55 * d - amb.current.intensity) * k
    if (hemisphere.current) hemisphere.current.intensity += (0.3 + 0.62 * d - hemisphere.current.intensity) * k
    if (sun.current) {
      sun.current.intensity += (0.12 + 1.3 * d - sun.current.intensity) * k
      sun.current.color.lerp(LERP(C_MOON, C_SUN, d), k)
    }
    bg.current.lerp(LERP(C_BG_NIGHT, C_BG_DAY, d), k)
  })
  return (
    <>
      <ambientLight ref={amb} intensity={reduce ? 0.42 + 0.55 * d : 0.85} />
      <hemisphereLight ref={hemisphere} args={['#ffffff', '#d8c9b0', reduce ? 0.3 + 0.62 * d : 0.88]} />
      <directionalLight ref={sun} position={[3, 6, 5]} intensity={reduce ? 0.12 + 1.3 * d : 0.7} color={C_SUN} castShadow={!low} shadow-mapSize={[1024, 1024]} />
    </>
  )
}

/** The window: sky by day, stars and a low moon by night. */
function WindowSky({ daylight, reduce }: { daylight: number; reduce: boolean }) {
  const skyMat = useRef<THREE.MeshStandardMaterial>(null)
  const nightThings = useRef<THREE.Group>(null)
  const dEase = useEased(daylight, 1.6)
  const STARS: [number, number][] = [[-0.52, 0.4], [-0.2, 0.48], [0.08, 0.34], [-0.38, 0.18], [0.3, 0.5], [-0.6, 0.05]]
  useEffect(() => { if (reduce) dEase.current = daylight }, [daylight, reduce])
  useFrame(({ clock }) => {
    const d = reduce ? daylight : dEase.current
    if (skyMat.current) {
      skyMat.current.color.copy(LERP(C_SKY_NIGHT, C_SKY_DAY, d))
      skyMat.current.emissive.copy(LERP(C_SKY_NIGHT, C_SKY_DAY, d))
      skyMat.current.emissiveIntensity = 0.16 + 0.55 * d
    }
    if (nightThings.current) {
      const n = (1 - d) * (reduce ? 1 : 0.85 + 0.15 * Math.sin(clock.elapsedTime * 1.7))
      nightThings.current.visible = n > 0.04
      nightThings.current.children.forEach((c) => {
        const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial
        m.opacity = n
      })
    }
  })
  return (
    <>
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[1.6, 1.2]} />
        <meshStandardMaterial ref={skyMat} color={C_SKY_DAY} emissive={C_SKY_DAY} emissiveIntensity={0.7} />
      </mesh>
      <group ref={nightThings} visible={false} position={[0, 0, 0.05]}>
        <mesh position={[0.46, 0.3, 0]}><circleGeometry args={[0.12, 20]} /><meshBasicMaterial color="#f4eeda" transparent opacity={0} /></mesh>
        <mesh position={[0.4, 0.34, -0.001]}><circleGeometry args={[0.105, 20]} /><meshBasicMaterial color={C_SKY_NIGHT} transparent opacity={1} /></mesh>
        {STARS.map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0]}><circleGeometry args={[0.016, 8]} /><meshBasicMaterial color="#f7f4e4" transparent opacity={0} /></mesh>
        ))}
      </group>
    </>
  )
}

/** Tea steam: three soft spheres that rise, widen and fade. Static under reduced motion. */
function Steam({ show }: { show: boolean }) {
  const ps = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  useFrame(({ clock }) => {
    if (!show) return
    ps.forEach((r, i) => {
      const m = r.current
      if (!m) return
      const t = (clock.elapsedTime * 0.22 + i * 0.34) % 1
      m.position.y = 0.12 + t * 0.2
      const s = 0.018 + t * 0.03
      m.scale.set(s / 0.018, s / 0.018, 1)
      ;(m.material as THREE.MeshBasicMaterial).opacity = 0.3 * (1 - t)
    })
  })
  if (!show) return null
  return (
    <group aria-hidden>
      {ps.map((r, i) => (
        <mesh key={i} ref={r} position={[i === 1 ? 0.012 : -0.012, 0.12, i * 0.01 - 0.01]}>
          <circleGeometry args={[0.018, 10]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0} />
        </mesh>
      ))}
    </group>
  )
}

/** The armchair cat. Tail flick speed answers the room's mood. */
function Cat({ threat, reduce, position, canPet, onPet }: { threat: boolean; reduce: boolean; position: [number, number, number]; canPet: boolean; onPet: () => void }) {
  const tail = useRef<THREE.Group>(null)
  const heart = useRef<THREE.Group>(null)
  const last = useRef(-99)
  const want = useRef(false)
  useFrame(({ clock }) => {
    if (want.current) { last.current = clock.elapsedTime; want.current = false }
    if (!tail.current) return
    const sp = threat ? 5.5 : 1.7
    const amp = threat ? 0.5 : 0.26
    tail.current.rotation.y = reduce ? 0.2 : Math.sin(clock.elapsedTime * sp) * amp
    // a greeting: the tail quickens and a paper heart floats up, then fades
    const since = clock.elapsedTime - last.current
    if (heart.current) {
      const show = since < 1.9
      heart.current.visible = show
      if (show) {
        heart.current.position.y = 0.2 + since * 0.16
        const m = (heart.current.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial
        m.opacity = Math.max(0, 1 - since / 1.9)
      }
    }
  })
  return (
    <group
      position={position}
      rotation-y={0.5}
      onClick={(e) => { e.stopPropagation(); if (canPet) { onPet(); want.current = true } }}
      onPointerOver={() => { if (canPet) document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      {/* curled body */}
      <mesh rotation-z={Math.PI / 2}><capsuleGeometry args={[0.11, 0.24, 6, 14]} /><meshStandardMaterial color="#8a7460" /></mesh>
      {/* head */}
      <group position={[0.2, 0.07, 0]}>
        <mesh><sphereGeometry args={[0.095, 14, 14]} /><meshStandardMaterial color="#8a7460" /></mesh>
        <mesh position={[-0.015, 0.085, 0.045]} rotation-z={0.2}><coneGeometry args={[0.03, 0.055, 6]} /><meshStandardMaterial color="#6f5c4a" /></mesh>
        <mesh position={[-0.015, 0.085, -0.045]} rotation-z={0.2}><coneGeometry args={[0.03, 0.055, 6]} /><meshStandardMaterial color="#6f5c4a" /></mesh>
        <mesh position={[0.06, 0.0, 0.03]}><sphereGeometry args={[0.014, 6, 6]} /><meshStandardMaterial color="#2b2118" /></mesh>
        <mesh position={[0.06, 0.0, -0.03]}><sphereGeometry args={[0.014, 6, 6]} /><meshStandardMaterial color="#2b2118" /></mesh>
        <mesh position={[0.088, -0.02, 0]}><sphereGeometry args={[0.02, 8, 8]} /><meshStandardMaterial color="#d9a6a0" /></mesh>
      </group>
      {/* tail, around the paws */}
      <group ref={tail} position={[-0.2, -0.04, 0.02]}>
        <mesh rotation-z={-0.5}><capsuleGeometry args={[0.028, 0.2, 5, 10]} /><meshStandardMaterial color="#6f5c4a" /></mesh>
      </group>
      {/* cream chest patch */}
      <mesh position={[0.12, -0.045, 0]} rotation-z={Math.PI / 2}><capsuleGeometry args={[0.06, 0.14, 5, 12]} /><meshStandardMaterial color="#e6d7bd" /></mesh>
      {/* greeting heart — appears for a beat after a pat */}
      <group ref={heart} position={[0.18, 0.2, 0.08]} visible={false}>
        <Tag position={[0, 0, 0]} text="♥" width={0.16} tone="stop" facing={0} />
      </group>
    </group>
  )
}


function Device({ name, active, reduce, onDevice, children, position, tag }: {
  name: Device; active: boolean; reduce: boolean; onDevice: (d: Device) => void
  children: React.ReactNode; position: [number, number, number]; tag?: string
}) {
  const ring = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!ring.current) return
    ring.current.visible = active
    const s = reduce ? 1 : 1 + 0.12 * Math.sin(clock.elapsedTime * 4)
    ring.current.scale.set(s, s, 1)
    const m = ring.current.material as THREE.MeshBasicMaterial
    m.opacity = reduce ? 0.9 : 0.55 + 0.4 * Math.sin(clock.elapsedTime * 4)
  })
  return (
    <group
      position={position}
      onClick={(e) => { e.stopPropagation(); if (active) onDevice(name) }}
      onPointerOver={() => { if (active) document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      {children}
      {active && tag && <Tag position={[0, 0.42, 0]} text={tag} width={0.56} tone="pause" />}
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} visible={false}>
        <ringGeometry args={[0.38, 0.46, 40]} />
        <meshBasicMaterial color={C.amber} transparent opacity={0.8} />
      </mesh>
    </group>
  )
}

function Phone({ active, reduce }: { active: boolean; reduce: boolean }) {
  const mat = useGlow(active, reduce)
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!g.current) return
    // a phone buzzing across the tabletop
    g.current.position.x = active && !reduce ? 0.014 * Math.sin(clock.elapsedTime * 26) : 0
    g.current.rotation.z = active && !reduce ? 0.02 * Math.sin(clock.elapsedTime * 26 + 1) : 0
  })
  return (
    <group ref={g} rotation={[0, 0.25, 0]}>
      <RoundedBox args={[0.24, 0.03, 0.46]} radius={0.02} position={[0, 0.02, 0]} castShadow>
        <meshStandardMaterial color={C.dark} />
      </RoundedBox>
      <mesh position={[0, 0.037, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.2, 0.4]} />
        <meshStandardMaterial ref={mat} color="#0d1b27" emissive={active ? C.amber : C.screen} emissiveIntensity={0.1} />
      </mesh>
    </group>
  )
}

function Laptop({ active, reduce }: { active: boolean; reduce: boolean }) {
  const mat = useGlow(active, reduce)
  const light = useRef<THREE.PointLight>(null)
  useFrame(({ clock }) => {
    if (light.current) light.current.intensity = active && !reduce ? 0.5 + 0.35 * Math.sin(clock.elapsedTime * 9) : 0
  })
  return (
    <group rotation={[0, -0.3, 0]}>
      <RoundedBox args={[0.7, 0.03, 0.48]} radius={0.015} position={[0, 0.02, 0]} castShadow><meshStandardMaterial color="#9aa8b4" /></RoundedBox>
      <group position={[0, 0.035, -0.24]} rotation-x={-0.28}>
        <RoundedBox args={[0.7, 0.46, 0.025]} radius={0.015} position={[0, 0.23, 0]} castShadow><meshStandardMaterial color="#9aa8b4" /></RoundedBox>
        <mesh position={[0, 0.23, 0.014]}>
          <planeGeometry args={[0.62, 0.38]} />
          <meshStandardMaterial ref={mat} color="#0d1b27" emissive={active ? C.amber : C.screen} emissiveIntensity={0.1} />
        </mesh>
        <pointLight ref={light} position={[0, 0.35, 0.25]} color={C.amber} intensity={0} distance={1.6} />
      </group>
    </group>
  )
}

function Landline({ active, reduce }: { active: boolean; reduce: boolean }) {
  const mat = useGlow(active, reduce)
  const handset = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!handset.current) return
    handset.current.rotation.z = active && !reduce ? 0.08 * Math.sin(clock.elapsedTime * 30) : 0
  })
  return (
    <group>
      <RoundedBox args={[0.38, 0.1, 0.32]} radius={0.03} position={[0, 0.05, 0]} castShadow>
        <meshStandardMaterial ref={mat} color="#c9382e" emissive={active ? C.amber : '#000000'} emissiveIntensity={0.1} />
      </RoundedBox>
      <group ref={handset} position={[0, 0.14, 0]}>
        <RoundedBox args={[0.34, 0.06, 0.09]} radius={0.03} castShadow><meshStandardMaterial color="#a32a22" /></RoundedBox>
      </group>
      {/* coiled cord hint */}
      <mesh position={[0.16, 0.06, 0.14]} rotation={[Math.PI / 2, 0, 0.4]}>
        <torusGeometry args={[0.06, 0.012, 6, 20]} />
        <meshStandardMaterial color="#8f241d" />
      </mesh>
    </group>
  )
}

/** The five scam stages on the wall. They light one by one, never all at once. */
const STAGE_GREY = new THREE.Color('#8896a2')
const STAGE_ON = { amber: new THREE.Color(C.pause), red: new THREE.Color(C.stop) }
const BLACK = new THREE.Color('#000000')
function StageLights({ lit, tone, showLabels }: { lit: number; tone: 'amber' | 'red'; showLabels: boolean }) {
  const meshes = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  const progress = useEased(lit, 2.2)
  useFrame(({ clock }) => {
    meshes.forEach((r, i) => {
      const mesh = r.current
      if (!mesh) return
      const m = mesh.material as THREE.MeshStandardMaterial
      const local = Math.min(1, Math.max(0, progress.current - i))
      const pulse = 0.7 + 0.3 * Math.sin(clock.elapsedTime * 3 + i)
      m.emissiveIntensity += (local * pulse - m.emissiveIntensity) * 0.18
      m.color.copy(STAGE_GREY).lerp(STAGE_ON[tone], local)
      m.emissive.copy(local > 0.02 ? STAGE_ON[tone] : BLACK)
      const s = 1 + local * 0.14 * Math.sin(clock.elapsedTime * 2.2 + i * 0.9)
      mesh.scale.set(s, s, s)
    })
  })
  return (
    <group position={[-0.5, 2.7, -2.86]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} ref={meshes[i]} position={[i * 0.48, 0, 0]}>
          <sphereGeometry args={[0.13, 20, 20]} />
          <meshStandardMaterial color={STAGE_GREY} emissiveIntensity={0} />
        </mesh>
      ))}
      {showLabels && STAGE_NAMES.map((n, i) => (
        <Tag key={n} position={[i * 0.48, -0.34, 0.02]} text={n} width={0.42} />
      ))}
    </group>
  )
}

const STAGE_NAMES = ['Hook', 'Pressure', 'Doorway', 'Harvest', 'Cash out']

/** Wall clock that actually runs — the room lives quietly in the background. */
function Clock({ time }: { time: { seconds: number; minutes: number } }) {
  const hour = useRef<THREE.Group>(null)
  const minute = useRef<THREE.Group>(null)
  const started = useRef<number | null>(null)
  useFrame(({ clock }) => {
    if (started.current === null) started.current = clock.elapsedTime
    const el = clock.elapsedTime - started.current
    if (hour.current) hour.current.rotation.z = (time.seconds / 43200) * Math.PI * 2 - el * 0.02
    if (minute.current) minute.current.rotation.z = (time.minutes / 60) * Math.PI * 2 - el * 0.24
  })
  return (
    <group position={[1.9, 2.45, -2.9]}>
      <mesh><cylinderGeometry args={[0.34, 0.34, 0.06, 28]} /><meshStandardMaterial color={C.frame} /></mesh>
      <mesh position={[0, 0, 0.04]} rotation-x={Math.PI / 2}><circleGeometry args={[0.29, 28]} /><meshStandardMaterial color="#fbfbf6" /></mesh>
      <group ref={hour} position={[0, 0, 0.06]}><mesh position={[0, 0.08, 0]}><boxGeometry args={[0.03, 0.16, 0.015]} /><meshStandardMaterial color={C.dark} /></mesh></group>
      <group ref={minute} position={[0, 0, 0.07]}><mesh position={[0, 0.12, 0]}><boxGeometry args={[0.022, 0.24, 0.015]} /><meshStandardMaterial color={C.dark} /></mesh></group>
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} rotation-z={(i / 12) * Math.PI * 2} position={[0, 0, 0.05]}>
          <mesh position={[0, 0.26, 0]}><boxGeometry args={[0.018, 0.04, 0.01]} /><meshStandardMaterial color="#7c8a96" /></mesh>
        </mesh>
      ))}
    </group>
  )
}

/** Savings jar that pulses softly when pretend money leaves. */
function Jar({ ratio, label }: { ratio: number; label: boolean }) {
  const level = useEased(Math.max(0.02, 0.26 * Math.min(1, Math.max(0, ratio))), 2.2)
  const inner = useRef<THREE.Mesh>(null)
  const pop = useRef(0)
  const prev = useRef(ratio)
  useFrame(() => {
    if (prev.current - ratio > 0.001) pop.current = 1
    prev.current = ratio
    pop.current *= 0.92
    if (inner.current) {
      const h = level.current
      inner.current.scale.y = h / 0.26
      inner.current.position.y = 0.02 + h / 2
      const s = 1 + pop.current * 0.16
      inner.current.scale.x = s
      inner.current.scale.z = s
    }
  })
  return (
    <group position={[1.0, 0.8, 0.25]}>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.14, 0.14, 0.3, 24]} /><meshStandardMaterial color="#cfe8f5" transparent opacity={0.35} /></mesh>
      <mesh ref={inner}><cylinderGeometry args={[0.12, 0.12, 0.26, 24]} /><meshStandardMaterial color="#e8b92f" metalness={0.5} roughness={0.35} /></mesh>
      {/* a coin resting on top */}
      <mesh position={[0.05, 0.31, 0.03]}><cylinderGeometry args={[0.035, 0.035, 0.012, 12]} /><meshStandardMaterial color="#d9a41f" metalness={0.6} roughness={0.3} /></mesh>
      {label && <Tag position={[0, 0.52, 0]} text="Savings kept" width={0.48} tone="pause" />}
    </group>
  )
}

/** Wall calendar: today’s date, and a green tick once the daily pause is kept. */
function Calendar({ dateLabel, done }: { dateLabel: string; done: boolean }) {
  return (
    <group position={[2.78, 2.32, -2.89]}>
      <mesh><boxGeometry args={[0.5, 0.56, 0.03]} /><meshStandardMaterial color="#fbfbf6" /></mesh>
      <mesh position={[0, 0.21, 0.017]}><boxGeometry args={[0.5, 0.14, 0.008]} /><meshStandardMaterial color={C.stop} /></mesh>
      <Tag position={[0, 0.21, 0.03]} text={dateLabel.split(' ')[0]} width={0.3} tone="stop" />
      <Tag position={[0, -0.02, 0.03]} text={dateLabel.split(' ').slice(1).join(' ')} width={0.42} />
      {done && (
        <mesh position={[0, -0.19, 0.03]}>
          <circleGeometry args={[0.075, 20]} />
          <meshBasicMaterial color={C.go} />
        </mesh>
      )}
    </group>
  )
}

function Room({ s }: { s: SceneProps }) {
  const figure = useRef<THREE.Group>(null)
  const lampLight = useRef<THREE.PointLight>(null)
  const shadeMat = useRef<THREE.MeshStandardMaterial>(null)
  const daylight = daylightOf(s.minutes)
  useFrame(({ clock }) => {
    if (figure.current) {
      const m = figure.current.children[0] as THREE.Mesh
      const targetMat = m?.material as THREE.MeshStandardMaterial | undefined
      if (targetMat) {
        targetMat.opacity += ((s.threat ? 0.85 : 0) - targetMat.opacity) * 0.04
        figure.current.visible = targetMat.opacity > 0.02
      }
      figure.current.position.y = s.reduceMotion ? 0 : 0.02 * Math.sin(clock.elapsedTime * 1.5)
    }
    // at dusk hour the lamp is already awake; a bad call still dims it
    if (lampLight.current) lampLight.current.intensity += ((s.threat ? 0.25 : 0.85 + 0.75 * (1 - daylight)) - lampLight.current.intensity) * 0.03
    if (shadeMat.current) shadeMat.current.emissiveIntensity += (0.5 + 0.7 * (1 - daylight) - shadeMat.current.emissiveIntensity) * 0.03
  })
  // the wall clock keeps the hour of the story — 10:55 pm means twenty to eleven at night
  const mins = s.minutes ?? new Date().getHours() * 60 + new Date().getMinutes()
  const clockTime = { seconds: mins * 60 + new Date().getSeconds(), minutes: mins }

  return (
    <>
      {/* shell */}
      <mesh position={[0, -0.15, 0]} receiveShadow><boxGeometry args={[8.4, 0.3, 6.4]} /><meshStandardMaterial color={C.slab} /></mesh>
      <mesh position={[0, 0.001, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[8, 6]} /><meshStandardMaterial color={C.floor} /></mesh>
      <mesh position={[0, 1.6, -3]} receiveShadow><boxGeometry args={[8.4, 3.2, 0.2]} /><meshStandardMaterial color={C.back} /></mesh>
      <mesh position={[-4.1, 1.6, 0]} receiveShadow><boxGeometry args={[0.2, 3.2, 6.4]} /><meshStandardMaterial color={C.wall} /></mesh>
      <mesh position={[4.1, 1.6, 0]} receiveShadow><boxGeometry args={[0.2, 3.2, 6.4]} /><meshStandardMaterial color={C.wall} /></mesh>
      {/* skirting board, so walls meet floor warmly */}
      <mesh position={[0, 0.08, -2.88]}><boxGeometry args={[8, 0.16, 0.05]} /><meshStandardMaterial color="#f2ede4" /></mesh>
      {/* rug with a soft double ring */}
      <mesh position={[0, 0.01, -0.6]} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[1.9, 48]} /><meshStandardMaterial color={C.rug} /></mesh>
      <mesh position={[0, 0.012, -0.6]} rotation-x={-Math.PI / 2}><ringGeometry args={[1.5, 1.68, 48]} /><meshStandardMaterial color="#87a1b6" /></mesh>

      {/* window */}
      <group position={[-2.4, 1.75, -2.88]}>
        <mesh><boxGeometry args={[1.8, 1.4, 0.06]} /><meshStandardMaterial color="#ffffff" /></mesh>
        <WindowSky daylight={daylight} reduce={s.reduceMotion} />
        <mesh position={[0, 0, 0.06]}><boxGeometry args={[0.05, 1.2, 0.02]} /><meshStandardMaterial color="#ffffff" /></mesh>
        <mesh position={[0, 0, 0.06]}><boxGeometry args={[1.6, 0.05, 0.02]} /><meshStandardMaterial color="#ffffff" /></mesh>
        {/* sill + a small plant that drinks the light */}
        <mesh position={[0, -0.74, 0.12]}><boxGeometry args={[1.9, 0.07, 0.3]} /><meshStandardMaterial color="#f2ede4" /></mesh>
        <group position={[0.62, -0.6, 0.12]}>
          <mesh><cylinderGeometry args={[0.09, 0.07, 0.12, 12]} /><meshStandardMaterial color={C.pot} /></mesh>
          <mesh position={[0, 0.16, 0]}><sphereGeometry args={[0.14, 10, 10]} /><meshStandardMaterial color={C.leaf} /></mesh>
          <mesh position={[0.07, 0.24, 0.02]}><sphereGeometry args={[0.09, 8, 8]} /><meshStandardMaterial color="#5c9068" /></mesh>
        </group>
      </group>

      {/* framed family wall art: three simple cards on the back wall */}
      {[-1.0, -0.3, 0.4].map((x, i) => (
        <group key={x} position={[x, 2.1, -2.9]}>
          <mesh><boxGeometry args={[0.52, 0.62, 0.04]} /><meshStandardMaterial color={C.frame} /></mesh>
          <mesh position={[0, 0, 0.03]}><planeGeometry args={[0.44, 0.54]} /><meshStandardMaterial color={['#f7e6c4', '#dfe9f2', '#f3dcd7'][i]} /></mesh>
        </group>
      ))}

      {/* bookshelf in the corner */}
      <group position={[-3.4, 0, -2.2]} rotation-y={0.5}>
        <RoundedBox args={[0.9, 1.7, 0.3]} radius={0.02} position={[0, 0.85, 0]} castShadow><meshStandardMaterial color={C.wood} /></RoundedBox>
        {[0.45, 0.95, 1.45].map((y) => (
          <group key={y} position={[0, y, 0.08]}>
            {[0, 1, 2, 3].map((b) => (
              <mesh key={b} position={[-0.3 + b * 0.19, 0.08, 0]} rotation-z={b === 3 ? 0.25 : 0}>
                <boxGeometry args={[0.12, 0.26, 0.18]} />
                <meshStandardMaterial color={C.book[(b + Math.round(y * 3)) % C.book.length]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* armchair + floor lamp: the reading corner */}
      <group position={[3.1, 0, 0.9]} rotation-y={-0.9}>
        <RoundedBox args={[0.9, 0.45, 0.85]} radius={0.12} position={[0, 0.33, 0]} castShadow><meshStandardMaterial color={C.sofa} /></RoundedBox>
        <RoundedBox args={[0.9, 0.65, 0.22]} radius={0.1} position={[0, 0.72, -0.32]} castShadow><meshStandardMaterial color={C.sofa} /></RoundedBox>
        <RoundedBox args={[0.34, 0.16, 0.34]} radius={0.07} position={[-0.16, 0.58, 0.05]} castShadow><meshStandardMaterial color={C.cushion} /></RoundedBox>
        <Cat threat={s.threat} reduce={s.reduceMotion} position={[-0.16, 0.79, 0.05]} canPet={s.canPet} onPet={s.onPet} />
        {[[-0.36, -0.3], [0.36, -0.3], [-0.36, 0.3], [0.36, 0.3]].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 0.06, z]}><cylinderGeometry args={[0.045, 0.05, 0.14, 8]} /><meshStandardMaterial color={C.wood} /></mesh>
        ))}
      </group>
      <group position={[3.85, 0, -0.6]}>
        <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.24, 0.28, 0.1, 16]} /><meshStandardMaterial color={C.wood} /></mesh>
        <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.025, 0.025, 1.6, 8]} /><meshStandardMaterial color="#5c4632" /></mesh>
        <mesh position={[0, 1.68, 0]}><coneGeometry args={[0.24, 0.3, 20, 1, true]} /><meshStandardMaterial ref={shadeMat} color={C.lamp} emissive={C.lamp} emissiveIntensity={0.6} side={THREE.DoubleSide} /></mesh>
        <pointLight ref={lampLight} position={[0, 1.5, 0]} color="#ffd9a0" intensity={0.85} distance={4.5} decay={2} />
      </group>

      {/* big plant by the door side */}
      <group position={[3.5, 0, 2.05]}>
        <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.2, 0.16, 0.36, 14]} /><meshStandardMaterial color={C.pot} /></mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0.12 * Math.sin(i * 2.4), 0.62 + 0.1 * (i % 3), 0.12 * Math.cos(i * 2.4)]} rotation={[0.4 * Math.cos(i * 2.4), i * 1.3, 0.4 * Math.sin(i * 2.4)]}>
            <coneGeometry args={[0.07, 0.7, 6]} />
            <meshStandardMaterial color={i % 2 ? C.leaf : '#5c9068'} />
          </mesh>
        ))}
      </group>

      {/* doorway hint on the right wall + mat */}
      <mesh position={[4.02, 1.1, 1.4]}><boxGeometry args={[0.16, 2.2, 1.1]} /><meshStandardMaterial color="#aebfcb" /></mesh>
      <mesh position={[3.85, 0.012, 1.4]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.55, 0.9]} /><meshStandardMaterial color="#7fa08c" /></mesh>

      {/* quiet silhouette that appears after a mistake */}
      <group ref={figure} position={[-2.4, 0, -2.4]} visible={false}>
        <mesh position={[0, 0.65, 0]}><capsuleGeometry args={[0.28, 0.7, 6, 14]} /><meshStandardMaterial color="#1a2430" transparent opacity={0} /></mesh>
        <mesh position={[0, 1.5, 0]}><sphereGeometry args={[0.24, 16, 16]} /><meshStandardMaterial color="#1a2430" transparent opacity={0} /></mesh>
      </group>

      <StageLights lit={s.lit} tone={s.litTone} showLabels={s.showLabels} />
      <Clock time={clockTime} />
      <Calendar dateLabel={s.dateLabel} done={s.dailyDone} />
      {s.showLabels && <Tag position={[1.9, 1.98, -2.88]} text="The room’s clock" width={0.5} />}
      {s.showLabels && <Tag position={[0, 3.02, -2.86]} text="How far a scam gets if you don’t pause" width={1.7} />}

      {s.showLabels && (
        <group position={[3.1, 1.32, 1.5]}>
          <Tag position={[0, 0, 0]} text="Milo · say hello" width={0.5} />
        </group>
      )}
      {/* fridge with the child's drawing */}
      <group position={[3.0, 1.05, -2.3]}>
        <RoundedBox args={[1.1, 2.1, 0.9]} radius={0.05} castShadow><meshStandardMaterial color={C.white} /></RoundedBox>
        <mesh position={[0, 0.1, 0.46]}><planeGeometry args={[0.52, 0.66]} /><meshStandardMaterial color="#fffdf4" /></mesh>
        {[C.stop, C.pause, C.go].map((c, i) => (
          <mesh key={c} position={[0, 0.3 - i * 0.2, 0.465]}><planeGeometry args={[0.4, 0.13]} /><meshStandardMaterial color={c} /></mesh>
        ))}
        {['Don’t give.', 'Don’t click.', 'Verify.'].map((txt, i) => (
          <Tag key={txt} position={[0, 0.3 - i * 0.2, 0.475]} text={txt} width={0.34} tone={i === 2 ? 'go' : 'ink'} />
        ))}
        {s.showLabels && <Tag position={[0, 1.22, 0.46]} text="The fridge drawing" width={0.55} />}
        {/* a magnet or two */}
        <mesh position={[-0.38, 0.85, 0.456]}><circleGeometry args={[0.045, 12]} /><meshStandardMaterial color={C.stop} /></mesh>
        <mesh position={[0.34, -0.55, 0.456]}><circleGeometry args={[0.045, 12]} /><meshStandardMaterial color={C.go} /></mesh>
      </group>

      {/* table */}
      <group position={[0, 0, -0.8]}>
        <RoundedBox args={[2.6, 0.1, 1.3]} radius={0.04} position={[0, 0.75, 0]} castShadow receiveShadow><meshStandardMaterial color={C.wood} /></RoundedBox>
        {[[-1.15, -0.5], [1.15, -0.5], [-1.15, 0.5], [1.15, 0.5]].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 0.37, z]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.75, 10]} /><meshStandardMaterial color={C.wood} /></mesh>
        ))}
        <Device name="phone" position={[-0.55, 0.8, 0.1]} active={s.device === 'phone'} reduce={s.reduceMotion} onDevice={s.onDevice} tag="Tap the phone">
          <Phone active={s.device === 'phone'} reduce={s.reduceMotion} />
        </Device>
        <Device name="laptop" position={[0.35, 0.8, -0.1]} active={s.device === 'laptop'} reduce={s.reduceMotion} onDevice={s.onDevice} tag="Tap the laptop">
          <Laptop active={s.device === 'laptop'} reduce={s.reduceMotion} />
        </Device>
        <Jar ratio={s.savingsRatio} label={s.showLabels} />
        {/* a cup of tea, always warm */}
        <group position={[-0.1, 0.8, 0.4]}>
          <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.06, 0.05, 0.1, 14]} /><meshStandardMaterial color="#e8eef2" /></mesh>
          <mesh position={[0.075, 0.06, 0]}><torusGeometry args={[0.03, 0.008, 6, 14]} /><meshStandardMaterial color="#e8eef2" /></mesh>
          <Steam show={!s.reduceMotion && !s.low} />
        </group>
      </group>

      {/* landline on a side table */}
      <group position={[-2.7, 0, -1.6]}>
        <mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.38, 0.38, 0.06, 24]} /><meshStandardMaterial color={C.wood} /></mesh>
        <mesh position={[0, 0.27, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.55, 10]} /><meshStandardMaterial color={C.wood} /></mesh>
        <Device name="landline" position={[0, 0.58, 0]} active={s.device === 'landline'} reduce={s.reduceMotion} onDevice={s.onDevice} tag="Answer the landline">
          <Landline active={s.device === 'landline'} reduce={s.reduceMotion} />
        </Device>
      </group>
    </>
  )
}

function Rig({ reduce }: { reduce: boolean }) {
  useFrame(({ camera, pointer }) => {
    if (!reduce) camera.position.x += (pointer.x * 0.7 - camera.position.x) * 0.04
    camera.lookAt(0, 1.0, -1.1)
  })
  return null
}

export default function Scene(props: SceneProps) {
  const daylight = daylightOf(props.minutes)
  return (
    <Canvas
      shadows={!props.low}
      dpr={props.low ? 1 : [1, 1.75]}
      camera={{ position: [0, 3.0, 5.8], fov: 40 }}
      frameloop={props.reduceMotion ? 'demand' : 'always'}
      gl={{ antialias: !props.low, powerPreference: props.low ? 'low-power' : 'default' }}
      aria-hidden
    >
      <Lights daylight={daylight} threat={props.threat} low={props.low} reduce={props.reduceMotion} />
      <Rig reduce={props.reduceMotion} />
      <Room s={props} />
    </Canvas>
  )
}
