'use client'
import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import EnquireAbout from '@/components/EnquireAbout'
import Pic from '@/components/Pic'

const rooms = [
  { src: 'office', title: 'A desk by the water', text: 'Individual offices, with glazing that carries daylight deep into the room.', alt: 'Concept office with desks beside full-height windows over the river' },
  { src: 'corporate', title: 'A company on one level', text: 'Corporate floors with space for teams, meeting rooms and places to pause.', alt: 'Concept corporate floor with curved glass meeting rooms and lounge seating' },
  { src: 'cafe', title: 'Lunch on the 17th floor', text: 'A common cafeteria, alongside the gym and three terrace restaurants.', alt: 'Concept cafeteria with marble tables, velvet chairs and a green marble coffee counter, high above the river' },
] as const

export default function Interiors() {
  const root = useRef<HTMLElement>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const items = gsap.utils.toArray<HTMLElement>('.room')
      root.current!.dataset.pinned = 'true'
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5 } })
      items.forEach((el, k) => {
        if (!k) return
        tl.fromTo(el, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, k * 1.5 - 1)
          .fromTo(el.querySelector('img'), { xPercent: 12 }, { xPercent: 0, duration: 1 }, '<')
          .to(items[k - 1].querySelector('img'), { xPercent: -8, duration: 1 }, '<')
      })
      tl.to({}, { duration: 0.5 })
      return () => { delete root.current?.dataset.pinned }
    })
  }, { scope: root })
  return (
    <section ref={root} className="interiors" aria-label="Interior concepts">
      <div className="interiors-pin">
        {rooms.map((r, k) => (
          <figure key={r.src} className="room">
            <Pic name={r.src} w={1672} h={941} alt={r.alt} />
            <figcaption><h2>{r.title}</h2><p>{r.text}</p><small>Concept interior. Units are handed over without furniture, ceilings or lighting.</small>{k === rooms.length - 1 && <EnquireAbout />}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
