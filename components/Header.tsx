'use client'
import { useEffect, useRef, useState } from 'react'
import MenuIcon from './MenuIcon'

const links = [['#project', 'Project'], ['#river', 'Riverfront'], ['#architecture', 'Architecture'], ['#spaces', 'Spaces'], ['#location', 'Location'], ['#gallery', 'Gallery'], ['#developers', 'Developers']] as const

export default function Header() {
  const [solid, setSolid] = useState(false)
  const [active, setActive] = useState('')
  const bar = useRef<HTMLSpanElement>(null)
  const menu = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const spy = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)), { rootMargin: '-45% 0px -50% 0px' })
    links.forEach(([h]) => { const el = document.querySelector(h); if (el) spy.observe(el) })
    let raf = 0
    const tick = () => {
      raf = 0
      // The name stands above the headline, so the logo waits until that has scrolled away.
      setSolid(scrollY > innerHeight * 0.3)
      const max = document.documentElement.scrollHeight - innerHeight
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick) }
    addEventListener('scroll', onScroll, { passive: true }); tick()
    return () => { spy.disconnect(); removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [])
  const close = () => menu.current?.close()
  return (
    <header className="header" data-home data-solid={solid || undefined}>
      <span ref={bar} className="progress" aria-hidden="true" />
      <a href="#top" className="logo"><img src="/brand/logo-horizontal-gold.svg" width={940} height={176} alt="The Opportunity Pier, back to top" /></a>
      <nav aria-label="Main">{links.map(([h, l]) => <a key={h} href={h} aria-current={active === h ? 'location' : undefined}>{l}</a>)}</nav>
      <a className="header-cta" href="#enquire">Enquire Now</a>
      <button type="button" className="menu-btn" aria-label="Menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}><MenuIcon /></button>
      <dialog ref={menu} className="menu" data-lenis-prevent aria-label="Menu">
        <div className="menu-top">
          <img src="/brand/logo-horizontal-gold.svg" width={940} height={176} alt="" />
          <button type="button" aria-label="Close" onClick={close}><MenuIcon close /></button>
        </div>
        <nav aria-label="Mobile">{links.map(([h, l]) => <a key={h} href={h} onClick={close}>{l}</a>)}<a href="#enquire" onClick={close}>Enquire Now</a></nav>
      </dialog>
    </header>
  )
}
