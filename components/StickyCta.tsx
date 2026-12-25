'use client'
import { useEffect, useState } from 'react'

/** Mobile-only enquiry bar: appears after the hero, hides while the form is on screen. */
export default function StickyCta() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    let past = false, atForm = false
    const apply = () => setShow(past && !atForm)
    const onScroll = () => { const p = scrollY > innerHeight * 1.1; if (p !== past) { past = p; apply() } }
    const form = document.getElementById('enquire')
    const io = new IntersectionObserver(([e]) => { atForm = e.isIntersecting; apply() }, { threshold: 0.05 })
    if (form) io.observe(form)
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    return () => { io.disconnect(); removeEventListener('scroll', onScroll) }
  }, [])
  return (
    <div className="sticky-cta" data-show={show || undefined}>
      <a href="#enquire" tabIndex={show ? 0 : -1}>Arrange a visit <span aria-hidden="true">→</span></a>
    </div>
  )
}
