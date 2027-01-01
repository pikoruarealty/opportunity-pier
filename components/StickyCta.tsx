'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { smooth } from '@/lib/lenis'

/** Two small buttons in the corners of every page, from half a screen down: the glowing visit button and an arrow back to the top. Both hide while an enquiry form is on screen, so they never cover a field. */
export default function StickyCta() {
  const path = usePathname()
  const [show, setShow] = useState(false)
  useEffect(() => {
    let past = false, atForm = false
    const apply = () => setShow(past && !atForm)
    const onScroll = () => { const p = scrollY > innerHeight * 0.5; if (p !== past) { past = p; apply() } }
    const form = document.querySelector('#enquire, #enquiry-form')
    const io = new IntersectionObserver(([e]) => { atForm = e.isIntersecting; apply() }, { threshold: 0.05 })
    if (form) io.observe(form)
    apply()
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    return () => { io.disconnect(); removeEventListener('scroll', onScroll) }
  }, [path])
  const up = () => { if (smooth.current) smooth.current.scrollTo(0); else scrollTo({ top: 0, behavior: 'smooth' }) }
  return (
    <>
    <button type="button" className="go-up" data-show={show || undefined} tabIndex={show ? 0 : -1} aria-hidden={!show || undefined} aria-label="Back to top" onClick={up}>
      <svg width="18" height="18" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 13V1M1.5 6.5 7 1l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
    <div className="sticky-cta" data-show={show || undefined}>
      <a href={path === '/' ? '#enquire' : path === '/contact' ? '#enquiry-form' : '/contact#enquiry-form'} tabIndex={show ? 0 : -1} aria-hidden={!show || undefined}>Schedule a visit <span aria-hidden="true">→</span></a>
    </div>
    </>
  )
}
