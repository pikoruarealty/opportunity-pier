'use client'
import dynamic from 'next/dynamic'
import { Component, useEffect, useRef, useState, type ReactNode } from 'react'

const ArmillaryOrb = dynamic(() => import('./ArmillaryOrb'), { ssr: false })

/** Some browsers have no 3D graphics (switched off, old hardware, remote desktops). */
function has3D() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return gl !== null
  } catch {
    return false
  }
}

/** The ornament is decoration: if it fails, it disappears and the page stays. */
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** Loads three.js only on desktop, only when the section nears the viewport, and stops rendering when it leaves. */
export default function OrbClient() {
  const box = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (!box.current || !matchMedia('(min-width: 900px)').matches || !has3D()) return
    const io = new IntersectionObserver(([e]) => {
      setActive(e.isIntersecting)
      if (e.isIntersecting) setSeen(true)
    }, { rootMargin: '300px 0px' })
    io.observe(box.current)
    return () => io.disconnect()
  }, [])

  return <div ref={box} className="orb-sentinel" aria-hidden="true">{seen && <Quiet><ArmillaryOrb active={active} /></Quiet>}</div>
}
