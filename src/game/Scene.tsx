import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { Device } from './types'

const C = {
  wall: '#e6eef3', back: '#c5d6e0', floor: '#b48f66', slab: '#7d6247', rug: '#9fb6c8',
  wood: '#8b5a3a', dark: '#1d2b3a', white: '#f3f5f6', screen: '#3a7ca8', amber: '#ffc933',
  stop: '#d6372b', pause: '#f5b82e', go: '#2fa36b', sky: '#cfe9f7',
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

function Device({ name, active, reduce, onDevice, children, position }: {
  name: Device; active: boolean; reduce: boolean; onDevice: (d: Device) => void
  children: React.ReactNode; position: [number, number, number]
}) {
  const ring = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!ring.current) return
    ring.current.visible = active
    const s = reduce ? 1 : 1 + 0.12 * Math.sin(clock.elapsedTime * 4)
    ring.current.scale.set(s, s, 1)
  })
  return (
    <group
      position={position}
      onClick={(e) => { e.stopPropagation(); if (active) onDevice(name) }}
      onPointerOver={() => { if (active) document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    >
      {children}
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} visible={false}>
        <ringGeometry args={[0.38, 0.46, 40]} />
        <meshBasicMaterial color={C.amber} />
      </mesh>
    </group>
  )
}

function Phone({ active, reduce }: { active: boolean; reduce: boolean }) {
  const mat = useGlow(active, reduce)
  return (
    <group rotation={[0, 0.25, 0]}>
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
  return (
    <group rotation={[0, -0.3, 0]}>
      <RoundedBox args={[0.7, 0.03, 0.48]} radius={0.015} position={[0, 0.02, 0]} castShadow><meshStandardMaterial color="#9aa8b4" /></RoundedBox>
      <group position={[0, 0.035, -0.24]} rotation-x={-0.28}>
        <RoundedBox args={[0.7, 0.46, 0.025]} radius={0.015} position={[0, 0.23, 0]} castShadow><meshStandardMaterial color="#9aa8b4" /></RoundedBox>
        <mesh position={[0, 0.23, 0.014]}>
          <planeGeometry args={[0.62, 0.38]} />
          <meshStandardMaterial ref={mat} color="#0d1b27" emissive={active ? C.amber : C.screen} emissiveIntensity={0.1} />
        </mesh>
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
    </group>
  )
}

function Room({ s }: { s: SceneProps }) {
  const stageColor = s.litTone === 'red' ? C.stop : C.pause
  const jarH = Math.max(0.02, 0.26 * Math.min(1, Math.max(0, s.savingsRatio)))
  const figure = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!figure.current) return
    figure.current.visible = s.threat
    figure.current.position.y = s.reduceMotion ? 0 : 0.02 * Math.sin(clock.elapsedTime * 1.5)
  })

  return (
    <>
      {/* shell */}
      <mesh position={[0, -0.15, 0]} receiveShadow><boxGeometry args={[8.4, 0.3, 6.4]} /><meshStandardMaterial color={C.slab} /></mesh>
      <mesh position={[0, 0.001, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[8, 6]} /><meshStandardMaterial color={C.floor} /></mesh>
      <mesh position={[0, 1.6, -3]} receiveShadow><boxGeometry args={[8.4, 3.2, 0.2]} /><meshStandardMaterial color={C.back} /></mesh>
      <mesh position={[-4.1, 1.6, 0]} receiveShadow><boxGeometry args={[0.2, 3.2, 6.4]} /><meshStandardMaterial color={C.wall} /></mesh>
      <mesh position={[4.1, 1.6, 0]} receiveShadow><boxGeometry args={[0.2, 3.2, 6.4]} /><meshStandardMaterial color={C.wall} /></mesh>
      {/* rug */}
      <mesh position={[0, 0.01, -0.6]} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[1.9, 48]} /><meshStandardMaterial color={C.rug} /></mesh>

      {/* window */}
      <group position={[-2.4, 1.75, -2.88]}>
        <mesh><boxGeometry args={[1.8, 1.4, 0.06]} /><meshStandardMaterial color="#ffffff" /></mesh>
        <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.6, 1.2]} /><meshStandardMaterial color={C.sky} emissive={C.sky} emissiveIntensity={0.7} /></mesh>
        <mesh position={[0, 0, 0.06]}><boxGeometry args={[0.05, 1.2, 0.02]} /><meshStandardMaterial color="#ffffff" /></mesh>
        <mesh position={[0, 0, 0.06]}><boxGeometry args={[1.6, 0.05, 0.02]} /><meshStandardMaterial color="#ffffff" /></mesh>
      </group>
      {/* quiet silhouette that appears after a mistake */}
      <group ref={figure} position={[-2.4, 0, -2.4]} visible={false}>
        <mesh position={[0, 0.65, 0]}><capsuleGeometry args={[0.28, 0.7, 6, 14]} /><meshStandardMaterial color="#1a2430" transparent opacity={0.85} /></mesh>
        <mesh position={[0, 1.5, 0]}><sphereGeometry args={[0.24, 16, 16]} /><meshStandardMaterial color="#1a2430" transparent opacity={0.85} /></mesh>
      </group>

      {/* the five stages of a scam, lit as it advances */}
      <group position={[-0.5, 2.7, -2.86]}>
        {[0, 1, 2, 3, 4].map((i) => {
          const on = i < s.lit
          return (
            <mesh key={i} position={[i * 0.48, 0, 0]}>
              <sphereGeometry args={[0.13, 20, 20]} />
              <meshStandardMaterial color={on ? stageColor : '#8896a2'} emissive={on ? stageColor : '#000000'} emissiveIntensity={on ? 0.9 : 0} />
            </mesh>
          )
        })}
      </group>

      {/* fridge with the child's drawing */}
      <group position={[3.0, 1.05, -2.3]}>
        <RoundedBox args={[1.1, 2.1, 0.9]} radius={0.05} castShadow><meshStandardMaterial color={C.white} /></RoundedBox>
        <mesh position={[0, 0.1, 0.46]}><planeGeometry args={[0.52, 0.66]} /><meshStandardMaterial color="#fffdf4" /></mesh>
        {[C.stop, C.pause, C.go].map((c, i) => (
          <mesh key={c} position={[0, 0.3 - i * 0.2, 0.465]}><planeGeometry args={[0.4, 0.13]} /><meshStandardMaterial color={c} /></mesh>
        ))}
      </group>

      {/* table */}
      <group position={[0, 0, -0.8]}>
        <RoundedBox args={[2.6, 0.1, 1.3]} radius={0.04} position={[0, 0.75, 0]} castShadow receiveShadow><meshStandardMaterial color={C.wood} /></RoundedBox>
        {[[-1.15, -0.5], [1.15, -0.5], [-1.15, 0.5], [1.15, 0.5]].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 0.37, z]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.75, 10]} /><meshStandardMaterial color={C.wood} /></mesh>
        ))}
        <Device name="phone" position={[-0.55, 0.8, 0.1]} active={s.device === 'phone'} reduce={s.reduceMotion} onDevice={s.onDevice}>
          <Phone active={s.device === 'phone'} reduce={s.reduceMotion} />
        </Device>
        <Device name="laptop" position={[0.35, 0.8, -0.1]} active={s.device === 'laptop'} reduce={s.reduceMotion} onDevice={s.onDevice}>
          <Laptop active={s.device === 'laptop'} reduce={s.reduceMotion} />
        </Device>
        {/* savings jar: the level drops as pretend money is lost */}
        <group position={[1.0, 0.8, 0.25]}>
          <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.14, 0.14, 0.3, 24]} /><meshStandardMaterial color="#cfe8f5" transparent opacity={0.35} /></mesh>
          <mesh position={[0, 0.02 + jarH / 2, 0]}><cylinderGeometry args={[0.12, 0.12, jarH, 24]} /><meshStandardMaterial color="#e8b92f" metalness={0.5} roughness={0.35} /></mesh>
        </group>
      </group>

      {/* landline on a side table */}
      <group position={[-2.7, 0, -1.6]}>
        <mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.38, 0.38, 0.06, 24]} /><meshStandardMaterial color={C.wood} /></mesh>
        <mesh position={[0, 0.27, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.55, 10]} /><meshStandardMaterial color={C.wood} /></mesh>
        <Device name="landline" position={[0, 0.58, 0]} active={s.device === 'landline'} reduce={s.reduceMotion} onDevice={s.onDevice}>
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
  return (
    <Canvas
      shadows={!props.low}
      dpr={props.low ? 1 : [1, 1.75]}
      camera={{ position: [0, 3.0, 5.8], fov: 40 }}
      frameloop={props.reduceMotion ? 'demand' : 'always'}
      gl={{ antialias: !props.low, powerPreference: props.low ? 'low-power' : 'default' }}
      aria-hidden
    >
      <color attach="background" args={['#e9f0f4']} />
      <ambientLight intensity={0.9} />
      <hemisphereLight args={['#ffffff', '#d8c9b0', 0.9]} />
      <directionalLight position={[3, 6, 5]} intensity={1.4} castShadow={!props.low} shadow-mapSize={[1024, 1024]} />
      <Rig reduce={props.reduceMotion} />
      <Room s={props} />
    </Canvas>
  )
}
