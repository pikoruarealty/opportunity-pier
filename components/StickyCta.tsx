'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

/** Small glowing button in the corner of every page. Appears after the first screen, hides while an enquiry form is on screen. */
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
  return (
    <div className="sticky-cta" data-show={show || undefined}>
      <a href={path === '/' ? '#enquire' : path === '/contact' ? '#enquiry-form' : '/contact#enquiry-form'} tabIndex={show ? 0 : -1} aria-hidden={!show || undefined}>Schedule a visit <span aria-hidden="true">→</span></a>
    </div>
  )
}
