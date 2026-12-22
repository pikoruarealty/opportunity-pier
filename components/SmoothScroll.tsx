'use client'
import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { smooth } from '@/lib/lenis'

/** Inertial page scroll, driven by the GSAP ticker so ScrollTrigger and the hero timeline stay in lockstep. */
export default function SmoothScroll() {
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) return
    const lenis = new Lenis({
      lerp: 0.12,
      wheelMultiplier: 1,
      smoothWheel: true,
      anchors: { offset: -72 },
    })
    smooth.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    const refresh = () => ScrollTrigger.refresh()
    addEventListener('load', refresh)
    return () => {
      removeEventListener('load', refresh)
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
      smooth.current = null
    }
  }, [])
  return null
}
