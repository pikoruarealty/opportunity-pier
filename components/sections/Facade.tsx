'use client'
import { useRef } from 'react'
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/lib/gsap'
import EnquireAbout from '@/components/EnquireAbout'
import Pic from '@/components/Pic'

// The façade's two ends within the 2600px panorama, so the ruler is true to scale.
const START = 180 / 2600
const END = 2444 / 2600
const LENGTH = 130
const feet = (m: number) => Math.round(m * 3.28084)

export default function Facade() {
  const root = useRef<HTMLElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const metres = useRef<HTMLSpanElement>(null)
  const ft = useRef<HTMLElement>(null)

  // Plays once by itself when the building comes into view, on phones too: along the building, then back to where it began. Afterwards the strip can be swiped.
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION, () => {
      const box = view.current!, el = strip.current!
      const count = (m: number) => { metres.current!.textContent = String(Math.round(m)); ft.current!.textContent = `${feet(m)} ft` }
      const walk = { p: 0 }
      box.dataset.walking = 'true'
      box.scrollLeft = 0
      count(0)
      const finish = () => { delete box.dataset.walking; gsap.set(el, { clearProps: 'transform' }); box.scrollLeft = 0; count(LENGTH) }
      // Measured on every step, so turning the phone half way through does no harm.
      const move = () => gsap.set(el, { x: -walk.p * Math.max(0, el.offsetWidth - box.clientWidth) })
      const tween = gsap.timeline({ paused: true, onComplete: finish })
        .to(walk, { p: 1, duration: 5, ease: 'sine.inOut', onUpdate: () => { move(); count(walk.p * LENGTH) } })
        // The number stays at the full length on the way back.
        .to(walk, { p: 0, duration: 2.4, ease: 'sine.inOut', onUpdate: move }, '+=0.6')
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); tween.play() } }, { threshold: 0.6 })
      io.observe(box)
      return () => { io.disconnect(); tween.kill(); if (box.isConnected && metres.current) finish() }
    })
    ScrollTrigger.refresh()
  }, { scope: root })

  return (
    <section ref={root} id="architecture" className="facade light">
      <div className="facade-run">
        <div className="wrap facade-head">
          <h2 className="facade-h">Walk the length of it.</h2>
          <p className="facade-count" aria-label="130 metres, or 427 feet, of façade"><span ref={metres} aria-hidden="true">130</span><small aria-hidden="true">metres<em ref={ft}>427 ft</em></small></p>
        </div>
        <div ref={view} className="facade-view" tabIndex={0} role="group" aria-label="The full façade, scroll sideways to see all of it">
          <div ref={strip} className="facade-strip">
            <Pic name="facade" w={2600} h={455} sizes="2600px" alt="Panorama of the full façade: white vertical fins over dark glazing, with a copper band widening towards one end" />
            <div className="ruler" aria-hidden="true" style={{ left: `${START * 100}%`, width: `${(END - START) * 100}%` }}>
              {Array.from({ length: 27 }, (_, k) => <i key={k} data-major={k % 2 === 0 || undefined} style={{ left: `${(k * 5 / 130) * 100}%` }}>{k % 2 === 0 && <b>{k * 5}</b>}</i>)}
            </div>
          </div>
        </div>
      </div>
      <div className="wrap facade-detail">
        <figure data-open><Pic name="side" w={1100} h={2017} sizes="(max-width: 899px) 100vw, 42vw" alt="End elevation of the tower, with a slatted spine between two glazed volumes and recessed copper terraces" /></figure>
        <div>
          <h2 data-lines>Long, slim and open to the light.</h2>
          <p>White fins set the rhythm of the glass. Between them, copper bands open and close across the façade, then return around the corner as recessed terraces.</p>
          <dl className="measure">
            <div><dt>Length</dt><dd>130 m <small>427 ft</small></dd></div>
            <div><dt>Width</dt><dd>34 m <small>112 ft</small></dd></div>
            <div><dt>Height</dt><dd>66.13 m <small>217 ft</small></dd></div>
            <div><dt>Building plinth</dt><dd>4,420 sq m <small>47,577 sq ft</small></dd></div>
            <div><dt>Entrance screen</dt><dd>25 m LED <small>82 ft</small></dd></div>
            <div><dt>Glazing</dt><dd>Solar-control, specified to reduce heat gain</dd></div>
          </dl>
          <p className="by">Architect - Blocher Partners</p>
          <EnquireAbout />
        </div>
      </div>
    </section>
  )
}
