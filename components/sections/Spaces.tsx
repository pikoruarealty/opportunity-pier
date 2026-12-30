'use client'
import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from '@/lib/gsap'
import { smooth } from '@/lib/lenis'
import Pic from '@/components/Pic'
import { spaces } from '@/lib/content'

const interest: Record<string, string> = { dining: 'Terrace dining', corporate: 'Corporate offices', office: 'Office spaces', retail: 'High-street retail' }

export default function Spaces() {
  const [active, setActive] = useState(1)
  const [open, setOpen] = useState(true)
  // Until the first tap, the floors light up one after another to show that they can be chosen.
  const [touched, setTouched] = useState(false)
  const [seen, setSeen] = useState(false)
  const grid = useRef<HTMLDivElement>(null)
  const rows = useRef<(HTMLButtonElement | null)[]>([])
  const plan = useRef<HTMLDialogElement>(null)
  const timer = useRef(0)
  const s = spaces[active]

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.25 })
    io.observe(grid.current!)
    return () => { io.disconnect(); clearTimeout(timer.current) }
  }, [])

  const choose = (k: number, toggle = false) => {
    setTouched(true)
    setOpen(toggle && k === active ? !open : true)
    setActive(k)
    clearTimeout(timer.current)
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
            <div className="stack-img">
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
                        {'plan' in b && <button type="button" className="btn line" onClick={() => plan.current?.showModal()}>View floor plan</button>}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <dialog ref={plan} className="viewer plan" data-lenis-prevent aria-label={`${s.name} floor plan`} onClick={(e) => { if (e.target === plan.current) plan.current?.close() }}>
        {'plan' in s && (
          <div className="viewer-in">
            <div className="viewer-bar"><p>{s.planNote} Indicative layout.</p><button type="button" onClick={() => plan.current?.close()}>Close</button></div>
            <div className="plan-scroll" tabIndex={0} role="group" aria-label="Floor plan, scroll sideways to see all of it"><img src={`/img/${s.plan}.webp`} width={s.planSize[0]} height={s.planSize[1]} alt={`${s.name} floor plan`} loading="lazy" decoding="async" /></div>
          </div>
        )}
      </dialog>
    </section>
  )
}
