'use client'
import { gsap, MOTION, SplitText, ScrollTrigger, useGSAP } from '@/lib/gsap'

export default function Motion() {
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION, () => {
      /* 1. Headings rise: line by line with a mouse. On phones and tablets in one piece, because cutting them into lines left single words on lines of their own there. */
      const splits: SplitText[] = []
      let live = true
      const headings = gsap.utils.toArray<HTMLElement>('[data-lines]')
      if (matchMedia('(min-width: 900px) and (hover: hover)').matches) document.fonts.ready.then(() => {
        if (!live) return
        headings.forEach((el) => {
          splits.push(SplitText.create(el, {
            type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'ln',
            onSplit: (s) => gsap.from(s.lines, {
              yPercent: 105, duration: 1, stagger: 0.09, ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            }),
          }))
        })
      })
      else headings.forEach((el) => gsap.from(el, { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }))

      /* 2. Images open from centre-crop */
      gsap.utils.toArray<HTMLElement>('[data-open]').forEach((el) => {
        gsap.fromTo(el,
          { clipPath: 'inset(16% 14% 16% 14%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 15%', scrub: true } }
        )
      })

      /* 3. General fade-up reveal — batch so staggered siblings enter together */
      gsap.set('[data-reveal]', { opacity: 0, y: 28 })
      ScrollTrigger.batch('[data-reveal]', {
        interval: 0.08,
        batchMax: 6,
        onEnter: (batch) => gsap.to(batch, {
          opacity: 1, y: 0, duration: 0.72, stagger: 0.09, ease: 'power3.out', overwrite: 'auto',
        }),
        start: 'top 88%',
        once: true,
      })

      /* 4. Stat measure rows: stagger reveal on enter */
      gsap.utils.toArray<HTMLElement>('.measure:not(.floor-facts) > div').forEach((el, i) => {
        gsap.from(el, {
          opacity: 0, y: 18,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          duration: 0.55, ease: 'power2.out', delay: i * 0.06,
        })
      })

      /* 5. Distance bars: stagger x-slide in on first enter */
      gsap.utils.toArray<HTMLElement>('.distances li').forEach((el, i) => {
        gsap.from(el, {
          opacity: 0, x: -18,
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          duration: 0.5, ease: 'power2.out', delay: i * 0.055,
        })
      })

      /* 6. Project stat counters — count up numbers on scroll-enter */
      gsap.utils.toArray<HTMLElement>('[data-counter]').forEach((el) => {
        const target = parseFloat(el.dataset.counter!)
        const isInt = el.dataset.int === 'true'
        const decimals = isInt ? 0 : (el.dataset.counter!.split('.')[1]?.length ?? 0)
        const prefix = el.dataset.prefix ?? ''
        const suffix = el.dataset.suffix ?? ''
        const obj = { val: 0 }
        gsap.to(obj, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          onUpdate() {
            const v = obj.val
            const display = isInt
              ? Math.round(v).toLocaleString('en-IN')
              : v.toFixed(decimals)
            el.textContent = prefix + display + suffix
          },
        })
      })

      /* 7. Parallax on section backgrounds with data-parallax attr */
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const amount = parseFloat(el.dataset.parallax ?? '60')
        gsap.fromTo(el,
          { y: -amount * 0.5 },
          { y: amount * 0.5, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }
        )
      })

      /* 8. Amenities spec items — fade-scale in with stagger */
      gsap.utils.toArray<HTMLElement>('.spec > section').forEach((el, i) => {
        gsap.from(el, {
          opacity: 0, y: 24, scale: 0.98,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          duration: 0.65, ease: 'power2.out', delay: i * 0.08,
        })
      })

      /* 9. FAQ rows rise in */
      gsap.utils.toArray<HTMLElement>('[data-faq]').forEach((el, i) => {
        gsap.from(el, { opacity: 0, y: 22, duration: 0.7, ease: 'power3.out', delay: (i % 4) * 0.06, scrollTrigger: { trigger: el, start: 'top 92%', once: true } })
      })

      /* 10. Enquire image: slow settle as the section scrolls past */
      const eImg = document.querySelector<HTMLElement>('.enquire-visual img')
      if (eImg) gsap.fromTo(eImg, { scale: 1.12, yPercent: -3 }, { scale: 1, yPercent: 3, ease: 'none', scrollTrigger: { trigger: '.enquire', start: 'top bottom', end: 'bottom top', scrub: true } })

      /* 11. Footer: headline lines, columns */
      const footer = document.querySelector('.footer')
      if (footer) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: '.footer-cta', start: 'top 80%', once: true } })
        tl.from('.footer-cta .eyebrow', { opacity: 0, x: -16, duration: 0.6, ease: 'power2.out' })
          .from('.footer-cta h2', { opacity: 0, y: 60, duration: 1.1, ease: 'power3.out' }, '-=0.3')
          .from('.footer-cta-actions .btn', { opacity: 0, y: 20, stagger: 0.1, duration: 0.7, ease: 'power3.out' }, '-=0.6')
        gsap.from('[data-footer-col]', { opacity: 0, y: 30, stagger: 0.1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.footer-grid', start: 'top 85%', once: true } })
      }

      /* 12. Magnetic buttons (fine pointers only) */
      const cleanups: Array<() => void> = []
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        gsap.utils.toArray<HTMLElement>('[data-magnetic]').forEach((el) => {
          const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' })
          const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' })
          const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.22); yTo((e.clientY - r.top - r.height / 2) * 0.32) }
          const leave = () => { xTo(0); yTo(0) }
          el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave)
          cleanups.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) })
        })
      }

      return () => { live = false; splits.forEach((s) => s.revert()); cleanups.forEach((f) => f()) }
    })
  })
  return null
}
