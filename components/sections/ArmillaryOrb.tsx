'use client'
import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import type * as THREE from 'three'

function Rings() {
  const root = useRef<THREE.Group>(null!)
  const r1 = useRef<THREE.Mesh>(null!)
  const r2 = useRef<THREE.Mesh>(null!)
  const r3 = useRef<THREE.Mesh>(null!)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    root.current.rotation.y = t * 0.07
    root.current.rotation.x = Math.sin(t * 0.04) * 0.14
    r1.current.rotation.z = t * 0.13
    r2.current.rotation.x = -t * 0.09
    r3.current.rotation.y = t * 0.11
  })

  const copper = { color: '#c9a24a', metalness: 0.9, roughness: 0.07, emissive: '#6b5216' as const, emissiveIntensity: 0.22 }

  return (
    <group ref={root}>
      <mesh ref={r1} rotation={[Math.PI / 2.3, 0, 0]}>
        <torusGeometry args={[2.8, 0.024, 10, 120]} />
        <meshStandardMaterial {...copper} />
      </mesh>
      <mesh ref={r2} rotation={[Math.PI / 5, Math.PI / 4.2, 0]}>
        <torusGeometry args={[2.1, 0.017, 8, 96]} />
        <meshStandardMaterial {...copper} emissiveIntensity={0.16} />
      </mesh>
      <mesh ref={r3} rotation={[0.2, Math.PI / 6, Math.PI / 3]}>
        <torusGeometry args={[1.35, 0.013, 8, 72]} />
        <meshStandardMaterial {...copper} emissiveIntensity={0.3} />
      </mesh>
    </group>
  )
}

export default function ArmillaryOrb({ active = true }: { active?: boolean }) {
  return (
    <div className="orb-wrap" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 8], fov: 34 }} frameloop={active ? 'always' : 'never'} dpr={[1, 1.25]} gl={{ powerPreference: 'low-power' }}>
        <ambientLight intensity={0.35} />
        <pointLight position={[5, 7, 5]} intensity={5} color="#d9b45f" />
        <pointLight position={[-4, -3, 3]} intensity={1.4} color="#06241f" />
        <Suspense fallback={null}>
          <Rings />
        </Suspense>
      </Canvas>
    </div>
  )
}
