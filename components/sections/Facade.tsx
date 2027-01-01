'use client'
import { useRef } from 'react'
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/lib/gsap'
import EnquireAbout from '@/components/EnquireAbout'
import Pic from '@/components/Pic'

// The façade's two ends within the 2600px panorama, so the ruler is true to scale.
const START = 180 / 2600
const END = 2444 / 2600
const LENGTH = 130
// Seconds along the building, at its far end, and back.
const OUT = 5, REST = 0.6, BACK = 2.4
const feet = (m: number) => Math.round(m * 3.28084)

export default function Facade() {
  const root = useRef<HTMLElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const metres = useRef<HTMLSpanElement>(null)
  const ft = useRef<HTMLElement>(null)

  // In a loop while the building is on the screen, on phones too: along the building, then back to where it began.
  // A touch stops it so that the strip can be swiped. It goes on from there once it has been left alone.
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION, () => {
      const box = view.current!, el = strip.current!
      const count = (m: number) => { metres.current!.textContent = String(Math.round(m)); ft.current!.textContent = `${feet(m)} ft` }
      const room = () => Math.max(1, box.scrollWidth - box.clientWidth)
      const walk = { p: 0 }
      // Measured on every step, so turning the phone half way through does no harm.
      const move = () => gsap.set(el, { x: -walk.p * room() })
      const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.2 })
        .to(walk, { p: 1, duration: OUT, ease: 'sine.inOut', onUpdate: () => { move(); count(walk.p * LENGTH) } })
        // The number stays at the full length on the way back.
        .to(walk, { p: 0, duration: BACK, ease: 'sine.inOut', onUpdate: () => { move(); count(LENGTH) } }, `+=${REST}`)
      box.scrollLeft = 0
      count(0)

      let inView = false, held = false, finger = false, timer = 0
      const out = () => tl.time() < OUT + REST
      const hold = () => {
        clearTimeout(timer)
        if (held) return
        held = true
        tl.pause()
        const x = walk.p * room()
        gsap.set(el, { clearProps: 'transform' })
        box.scrollLeft = x
      }
      const release = () => {
        held = false
        const p = Math.min(1, Math.max(0, box.scrollLeft / room()))
        box.scrollLeft = 0
        // The moment of the walk at which the strip stands where it was left.
        const share = Math.acos(1 - 2 * (out() ? p : 1 - p)) / Math.PI
        tl.time(out() ? share * OUT : OUT + REST + share * BACK)
        walk.p = p
        move()
        if (inView) tl.play()
      }
      const later = () => { clearTimeout(timer); if (held && !finger) timer = window.setTimeout(release, 3000) }
      const down = () => { finger = true; hold() }
      const up = (e: TouchEvent) => { finger = e.touches.length > 0; later() }
      const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { hold(); later() } }
      const key = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { hold(); later() } }
      const scrolled = () => { if (!held) return; if (out()) count(box.scrollLeft / room() * LENGTH); later() }
      box.addEventListener('touchstart', down, { passive: true }); box.addEventListener('touchend', up); box.addEventListener('touchcancel', up)
      box.addEventListener('wheel', wheel, { passive: true }); box.addEventListener('keydown', key); box.addEventListener('scroll', scrolled, { passive: true })
      const io = new IntersectionObserver(([e]) => {
        if (e.intersectionRatio >= 0.6) inView = true
        else if (!e.isIntersecting) inView = false
        if (!held) tl.paused(!inView)
      }, { threshold: [0, 0.6] })
      io.observe(box)
      return () => {
        io.disconnect(); clearTimeout(timer); tl.kill()
        box.removeEventListener('touchstart', down); box.removeEventListener('touchend', up); box.removeEventListener('touchcancel', up)
        box.removeEventListener('wheel', wheel); box.removeEventListener('keydown', key); box.removeEventListener('scroll', scrolled)
        gsap.set(el, { clearProps: 'transform' })
        if (metres.current) count(LENGTH)
      }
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
          <div className="facade-strip"><div ref={strip} className="facade-walk">
            <Pic name="facade" w={2600} h={455} sizes="2600px" alt="Panorama of the full façade: white vertical fins over dark glazing, with a copper band widening towards one end" />
            <div className="ruler" aria-hidden="true" style={{ left: `${START * 100}%`, width: `${(END - START) * 100}%` }}>
              {Array.from({ length: 27 }, (_, k) => <i key={k} data-major={k % 2 === 0 || undefined} style={{ left: `${(k * 5 / 130) * 100}%` }}>{k % 2 === 0 && <b>{k * 5}</b>}</i>)}
            </div>
          </div></div>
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
