'use client'
import { useEffect } from 'react'

/**
 * Keeps sections that are sized by the screen at one height on phones and tablets.
 * In the Google app the page itself gets taller and shorter whenever the address bar hides or shows. Without this, every
 * section below the first screen jumped each time. Measured again only when the width changes, as when the phone is turned.
 */
export default function SteadyHeight() {
  useEffect(() => {
    if (!matchMedia('(hover: none)').matches) return
    const root = document.documentElement
    let width = 0
    const fix = () => {
      if (innerWidth === width) return
      width = innerWidth
      root.style.removeProperty('--svh')
      const probe = document.body.appendChild(document.createElement('div'))
      probe.style.cssText = 'position:fixed;top:0;height:100svh;visibility:hidden;pointer-events:none'
      const height = probe.offsetHeight
      probe.remove()
      if (height) root.style.setProperty('--svh', `${height / 100}px`)
    }
    fix()
    addEventListener('resize', fix)
    return () => { removeEventListener('resize', fix); root.style.removeProperty('--svh') }
  }, [])
  return null
}
