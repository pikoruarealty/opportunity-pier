'use client'
import { useRef } from 'react'
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/lib/gsap'
import Pic from '@/components/Pic'

// The façade's two ends within the 2600px panorama, so the ruler is true to scale.
const START = 180 / 2600
const END = 2444 / 2600

export default function Facade() {
  const root = useRef<HTMLElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const metres = useRef<HTMLSpanElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(`${MOTION} and (min-width: 600px)`, () => {
      const el = strip.current!
      const travel = () => Math.max(0, el.offsetWidth - innerWidth)
      const tween = gsap.fromTo(el, { x: 0 }, {
        x: () => -travel(), ease: 'none',
        scrollTrigger: {
          trigger: root.current!.querySelector('.facade-run'), start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true,
          onUpdate: (s) => { metres.current!.textContent = String(Math.round(s.progress * 130)) },
        },
      })
      metres.current!.textContent = '0'
      return () => { tween.kill(); if (metres.current) metres.current.textContent = '130' }
    })
    ScrollTrigger.refresh()
  }, { scope: root })

  return (
    <section ref={root} id="architecture" className="facade light">
      <div className="facade-run">
        <div className="facade-pin">
          <div className="wrap facade-head">
            <h2 className="facade-h">Walk the length of it.</h2>
            <p className="facade-count" aria-label="130 metres of façade"><span ref={metres} aria-hidden="true">130</span><small aria-hidden="true">metres</small></p>
          </div>
          <div className="facade-view">
            <div ref={strip} className="facade-strip">
              <Pic name="facade" w={2600} h={455} sizes="2600px" alt="Panorama of the full façade: white vertical fins over dark glazing, with a copper band widening towards one end" />
              <div className="ruler" aria-hidden="true" style={{ left: `${START * 100}%`, width: `${(END - START) * 100}%` }}>
                {Array.from({ length: 27 }, (_, k) => <i key={k} data-major={k % 2 === 0 || undefined} style={{ left: `${(k * 5 / 130) * 100}%` }}>{k % 2 === 0 && <b>{k * 5}</b>}</i>)}
              </div>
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
            <div><dt>Length</dt><dd>130 m</dd></div>
            <div><dt>Width</dt><dd>34 m</dd></div>
            <div><dt>Height</dt><dd>66.13 m</dd></div>
            <div><dt>Building plinth</dt><dd>4,420 sq m</dd></div>
            <div><dt>Entrance screen</dt><dd>25 m LED</dd></div>
            <div><dt>Glazing</dt><dd>Solar-control, specified to reduce heat gain</dd></div>
          </dl>
          <p className="by">Architecture by Blocher Partners</p>
        </div>
      </div>
    </section>
  )
}
