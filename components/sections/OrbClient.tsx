'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'

const ArmillaryOrb = dynamic(() => import('./ArmillaryOrb'), { ssr: false })

/** Loads three.js only on desktop, only when the section nears the viewport, and stops rendering when it leaves. */
export default function OrbClient() {
  const box = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (!box.current || !matchMedia('(min-width: 900px)').matches) return
    const io = new IntersectionObserver(([e]) => {
      setActive(e.isIntersecting)
      if (e.isIntersecting) setSeen(true)
    }, { rootMargin: '300px 0px' })
    io.observe(box.current)
    return () => io.disconnect()
  }, [])

  return <div ref={box} className="orb-sentinel" aria-hidden="true">{seen && <ArmillaryOrb active={active} />}</div>
}
