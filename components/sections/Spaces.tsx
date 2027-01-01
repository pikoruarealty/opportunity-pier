'use client'
import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from '@/lib/gsap'
import { smooth } from '@/lib/lenis'
import Pic from '@/components/Pic'
import { spaces } from '@/lib/content'

const interest: Record<string, string> = { dining: 'Terrace dining', corporate: 'Corporate offices', office: 'Office spaces', retail: 'High-street retail' }

/** How long the page stays on the picture, in milliseconds. */
const STAY = 1500

export default function Spaces() {
  const [active, setActive] = useState(1)
  const [open, setOpen] = useState(true)
  // The floors lit up in the picture. On phones they follow once the picture is on the screen.
  const [lit, setLit] = useState(1)
  // Until the first tap, the floors light up one after another to show that they can be chosen.
  const [touched, setTouched] = useState(false)
  const [seen, setSeen] = useState(false)
  const grid = useRef<HTMLDivElement>(null)
  const rows = useRef<(HTMLButtonElement | null)[]>([])
  const picture = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const stopTrip = useRef<(() => void) | null>(null)
  const s = spaces[lit]

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.25 })
    io.observe(grid.current!)
    return () => { io.disconnect(); clearTimeout(timer.current); stopTrip.current?.() }
  }, [])

  /** Phones and tablets, where the picture is above the list and out of sight: up to the picture, the floors light up, back down to the details. */
  const trip = (k: number) => {
    const lenis = smooth.current!, img = picture.current!
    const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2
    let wait = 0
    const end = () => {
      clearTimeout(wait)
      removeEventListener('touchstart', leave); removeEventListener('wheel', leave)
      stopTrip.current = null
    }
    // Whoever touches the page during the trip stays where they are.
    const leave = () => { end(); lenis.scrollTo(lenis.scroll, { immediate: true }); setLit(k); ScrollTrigger.refresh() }
    stopTrip.current = end
    addEventListener('touchstart', leave, { passive: true }); addEventListener('wheel', leave, { passive: true })
    // In numbers, because Lenis adds the page's scroll padding to an element.
    const go = (el: HTMLElement, top: number) => lenis.scrollTo(scrollY + el.getBoundingClientRect().top - top, { duration: 0.75, easing: ease, force: true })
    go(img, Math.max(88, (innerHeight - img.offsetHeight) / 2))
    wait = window.setTimeout(() => {
      // The sections below have moved.
      ScrollTrigger.refresh()
      setLit(k)
      wait = window.setTimeout(() => {
        go(rows.current[k]!, 80)
        wait = window.setTimeout(end, 800)
      }, STAY)
    }, 800)
  }

  const choose = (k: number, toggle = false) => {
    const opens = !(toggle && k === active && open)
    setTouched(true)
    setOpen(opens)
    setActive(k)
    clearTimeout(timer.current)
    stopTrip.current?.()
    if (toggle && opens && smooth.current && matchMedia('(max-width: 899px)').matches) { trip(k); return }
    setLit(k)
    timer.current = window.setTimeout(() => {
      // The sections below have moved, and closing a panel above can push the chosen row off the screen.
      ScrollTrigger.refresh()
      const row = rows.current[k], top = row?.getBoundingClientRect().top ?? 100
      if (!toggle || !row || top >= 72) return
      if (smooth.current) smooth.current.scrollTo(row, { offset: -88 })
      else scrollBy({ top: top - 88 })
    }, 560)
  }

  return (
    <section id="spaces" className="spaces">
      <div className="wrap">
        <p className="eyebrow">Spaces</p>
        <h2 data-lines>Find your floor.</h2>
        <p className="spaces-hint" data-touched={touched || undefined}><i aria-hidden="true" />Tap a floor to see what is inside.</p>
        <div className="spaces-grid" ref={grid} data-tour={(seen && !touched) || undefined}>
          <figure className="stack">
            <div className="stack-img" ref={picture}>
              <Pic name="elevation" w={1672} h={941} sizes="(max-width: 899px) 100vw, 60vw" alt="Front elevation of the tower" />
              <span className="dim" style={{ top: 0, height: `${s.band[0]}%` }} />
              <span className="dim" style={{ top: `${s.band[1]}%`, height: `${100 - s.band[1]}%` }} />
              <span className="glow" aria-hidden="true" style={{ top: `${s.band[0]}%`, height: `${s.band[1] - s.band[0]}%` }}><b key={s.id}>{s.floors}</b></span>
              {spaces.map((b, k) => <button key={b.id} type="button" tabIndex={-1} aria-hidden="true" className="band" style={{ top: `${b.band[0]}%`, height: `${b.band[1] - b.band[0]}%`, animationDelay: `${(spaces.length - 1 - k) * 0.35}s` }} onClick={() => choose(k)} />)}
            </div>
            <figcaption>Position on the elevation is indicative.</figcaption>
          </figure>
          <div className="floors">
            {spaces.map((b, k) => {
              const on = k === active && open
              return (
                <div key={b.id} className="floor" data-on={on || undefined}>
                  <h3><button ref={(el) => { rows.current[k] = el }} type="button" id={`floor-${b.id}`} aria-expanded={on} aria-controls={`panel-${b.id}`} style={{ animationDelay: `${(spaces.length - 1 - k) * 0.35}s` }} onClick={() => choose(k, true)}>
                    <span>{b.name}</span><small>{b.floors}</small><i className="acc-sign" aria-hidden="true" />
                  </button></h3>
                  <div className="acc-body" id={`panel-${b.id}`} role="region" aria-labelledby={`floor-${b.id}`} inert={!on}>
                    <div className="panel">
                      <p>{b.text}</p>
                      <dl className="measure floor-facts">{b.facts.map(([t, v]) => <div key={t}><dt>{t}</dt><dd>{v}</dd></div>)}</dl>
                      <div className="panel-actions">
                        <a className="btn solid" href="#enquire" onClick={() => dispatchEvent(new CustomEvent('enquire-about', { detail: interest[b.id] }))}>Enquire about this space</a>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
