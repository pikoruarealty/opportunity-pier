'use client'
import dynamic from 'next/dynamic'

const ArmillaryOrb = dynamic(() => import('./ArmillaryOrb'), { ssr: false })

export default function OrbClient() {
  return <ArmillaryOrb />
}
