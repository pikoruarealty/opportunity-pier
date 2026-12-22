'use client'
import { gsap, MOTION, SplitText, ScrollTrigger, useGSAP } from '@/lib/gsap'

export default function Motion() {
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION, () => {
      /* 1. Heading lines rise */
      const splits: SplitText[] = []
      let live = true
      document.fonts.ready.then(() => {
        if (!live) return
        gsap.utils.toArray<HTMLElement>('[data-lines]').forEach((el) => {
          splits.push(SplitText.create(el, {
            type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'ln',
            onSplit: (s) => gsap.from(s.lines, {
              yPercent: 105, duration: 1, stagger: 0.09, ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            }),
          }))
        })
      })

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
      gsap.utils.toArray<HTMLElement>('.measure > div').forEach((el, i) => {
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

      return () => { live = false; splits.forEach((s) => s.revert()) }
    })
  })
  return null
}
