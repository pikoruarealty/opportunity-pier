'use client'
import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'
import { FRAMES, PHASES, clamp, loadOrder, phaseAt, seqPos } from './sequence'

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const shade = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const nowRef = useRef<HTMLParagraphElement>(null)
  const target = useRef(0)
  const prevPhase = useRef(-1)
  const [ready, setReady] = useState(false)
  const [phase, setPhase] = useState(0)
  const [still, setStill] = useState(false)

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => { setStill(motion.matches); if (motion.matches) target.current = 0.4 }
    sync()
    motion.addEventListener('change', sync)
    return () => motion.removeEventListener('change', sync)
  }, [])

  // Sequence player: loads frames progressively, blends neighbours, follows the scroll target with damping.
  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext('2d', { alpha: false })!
    const prefix = innerWidth < 900 ? 'm' : 'd'
    // Encoded frames are kept (small); decoded bitmaps only for a window around the current frame (memory + main-thread safe).
    const blobs: (Blob | undefined)[] = new Array(FRAMES)
    const bm: (ImageBitmap | undefined)[] = new Array(FRAMES)
    const pending = new Set<number>()
    const ANCHOR = 15, AHEAD = 8, KEEP = 12
    let live = true, visible = true, dirty = true, cur = target.current, cw = 0, ch = 0, lastEvict = 0

    const ensure = (i: number) => {
      if (i < 0 || i >= FRAMES || bm[i] || pending.has(i) || !blobs[i]) return
      pending.add(i)
      createImageBitmap(blobs[i]!).then((b) => {
        pending.delete(i)
        if (!live) { b.close(); return }
        bm[i] = b; dirty = true
      }).catch(() => pending.delete(i))
    }
    const load = async (i: number) => {
      try {
        const r = await fetch(`/seq/${prefix}${String(i + 1).padStart(3, '0')}.webp`)
        blobs[i] = await r.blob()
        if (i % ANCHOR === 0 || Math.abs(i - Math.round(cur * (FRAMES - 1))) <= AHEAD) ensure(i)
      } catch { /* a missing frame is simply skipped */ }
    }
    ;(async () => {
      const order = loadOrder(FRAMES)
      await load(order[0])
      if (!live) return
      setReady(true)
      let k = 1
      const worker = async () => { while (live && k < order.length) await load(order[k++]) }
      await Promise.all([worker(), worker(), worker()])
    })()

    // Portrait screens continue the sky above the frame: average the top rows into a tiny strip, then stretch it smoothly.
    const strip = document.createElement('canvas')
    strip.width = 8; strip.height = 1
    const sctx = strip.getContext('2d')!
    const soft = document.createElement('canvas')
    const softCtx = soft.getContext('2d')!
    sctx.imageSmoothingQuality = 'high'
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1)
      cw = cv.width = Math.round(cv.clientWidth * dpr)
      ch = cv.height = Math.round(cv.clientHeight * dpr)
      dirty = true
    }
    resize()
    let timer = 0
    const onResize = () => { clearTimeout(timer); timer = window.setTimeout(resize, 120) }
    addEventListener('resize', onResize)

    const paint = (im: ImageBitmap, alpha: number) => {
      const iw = im.width, ih = im.height
      let s: number, dx: number, dy: number
      if (cw / ch < 0.9) {
        // Portrait: keep the tower large, centred on the building, and continue the sky above it.
        s = Math.max(cw / iw, (0.56 * ch) / ih)
        dx = clamp(cw / 2 - iw * s * 0.54, cw - iw * s, 0)
        dy = ch - ih * s
      } else {
        s = Math.max(cw / iw, ch / ih)
        dx = (cw - iw * s) / 2
        dy = (ch - ih * s) * 0.7
      }
      ctx.globalAlpha = alpha
      if (dy <= 0) {
        ctx.drawImage(im, dx, dy, iw * s, ih * s)
        return
      }
      // Portrait: extended sky above, then the frame's own top edge fades in over `fade` px so there is no seam.
      const fade = Math.round(Math.min(ih * s * 0.3, 200))
      sctx.globalAlpha = 1
      sctx.drawImage(im, 0, 0, iw, Math.round(ih * 0.06), 0, 0, 8, 1)
      ctx.imageSmoothingEnabled = true
      ctx.drawImage(strip, 0, 0, 8, 1, 0, 0, cw, dy + fade)
      soft.width = cw; soft.height = fade
      softCtx.globalCompositeOperation = 'source-over'
      softCtx.drawImage(im, dx, 0, iw * s, ih * s)
      softCtx.globalCompositeOperation = 'destination-in'
      const g = softCtx.createLinearGradient(0, 0, 0, fade)
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)')
      softCtx.fillStyle = g
      softCtx.fillRect(0, 0, cw, fade)
      ctx.drawImage(soft, 0, dy)
      ctx.save()
      ctx.beginPath(); ctx.rect(0, dy + fade, cw, ch); ctx.clip()
      ctx.drawImage(im, dx, dy, iw * s, ih * s)
      ctx.restore()
    }

    const draw = (pos: number) => {
      const f = pos * (FRAMES - 1)
      const i0 = Math.floor(f)
      let a = -1, b = -1
      for (let i = i0; i >= 0; i--) if (bm[i]) { a = i; break }
      for (let i = Math.min(FRAMES - 1, i0 + 1); i < FRAMES; i++) if (bm[i]) { b = i; break }
      if (a < 0 && b < 0) return
      if (a < 0) a = b
      if (b < 0) b = a
      paint(bm[a]!, 1)
      if (b !== a) paint(bm[b]!, clamp((f - a) / (b - a)))
      ctx.globalAlpha = 1
    }

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) dirty = true })
    io.observe(cv)

    const tick = (_: number, dtMs: number) => {
      if (!visible) return
      const center = Math.round(cur * (FRAMES - 1))
      for (let d = 0; d <= AHEAD; d++) { ensure(center + d); ensure(center - d) }
      const now = performance.now()
      if (now - lastEvict > 400) {
        lastEvict = now
        for (let i = 0; i < FRAMES; i++) if (bm[i] && i % ANCHOR !== 0 && Math.abs(i - center) > KEEP) { bm[i]!.close(); bm[i] = undefined }
      }
      const want = seqPos(target.current)
      const diff = want - cur
      if (Math.abs(diff) > 0.0002) {
        cur += diff * (1 - Math.exp(-Math.min(dtMs, 50) / 1000 * 14))
        dirty = true
      } else if (cur !== want) { cur = want; dirty = true }
      if (!dirty) return
      dirty = false
      draw(cur)
    }
    gsap.ticker.add(tick)
    return () => {
      live = false
      gsap.ticker.remove(tick)
      removeEventListener('resize', onResize)
      clearTimeout(timer)
      io.disconnect()
      bm.forEach((b) => b?.close())
    }
  }, [])

  useEffect(() => {
    if (still || phase === prevPhase.current || !nowRef.current) return
    prevPhase.current = phase
    const children = nowRef.current.children
    if (!children.length) return
    gsap.fromTo(children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.07, overwrite: 'auto' })
  }, [phase, still])

  useGSAP(() => {
    if (still) return
    const state = { p: 0 }
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true },
    })
    tl.to(state, { p: 1, duration: 1, onUpdate: () => { target.current = state.p; setPhase(phaseAt(state.p)) } }, 0)
      .to('[data-line]', { yPercent: -115, duration: 0.05, stagger: 0.01, ease: 'power1.in' }, 0.035)
      .to('[data-follow]', { autoAlpha: 0, duration: 0.035 }, 0.035)
      .to(shade.current, { autoAlpha: 0, duration: 0.06 }, 0.055)
      .fromTo('.day-now', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, 0.105)
  }, { scope: root, dependencies: [still], revertOnUpdate: true })

  return (
    <section ref={root} className="hero" id="top" data-still={still || undefined} aria-label="The Opportunity Pier, from dawn to day">
      <link rel="preload" as="image" href="/seq/d001.webp" media="(min-width: 900px)" fetchPriority="high" />
      <link rel="preload" as="image" href="/seq/m001.webp" media="(max-width: 899px)" fetchPriority="high" />
      <div className="hero-stage">
        <canvas ref={canvas} className="hero-canvas" data-ready={ready || undefined} role="img" aria-label="Architectural representation of The Opportunity Pier: a long glazed tower with sweeping copper bands above a planted retail base, from dawn to full daylight" />
        <div ref={shade} className="hero-shade" aria-hidden="true" />
        <div className="hero-copy">
          <h1>
            <span className="clip hero-name"><span data-line><span className="rise">The Opportunity Pier, Ahmedabad</span></span></span>
            <span className="clip"><span data-line><span className="rise">The Sabarmati Riverfront</span></span></span>
            <span className="clip"><span data-line><span className="rise" style={{ animationDelay: '.12s' }}>now has a business address.</span></span></span>
          </h1>
          <div data-follow className="hero-follow">
            <span className="hero-river" aria-hidden="true" />
            <p>The Opportunity Pier stands directly on the waterfront in Ahmedabad, with the river in view from every floor.</p>
            <div className="hero-actions">
              <a className="btn solid" href="#river">See the riverfront</a>
              <a className="btn line" href="#enquire">Enquire Now</a>
            </div>
          </div>
        </div>
        <p ref={nowRef} className="day-now">
          <strong>{PHASES[phase].label}</strong>
          <span>{PHASES[phase].line}</span>
        </p>
        <aside className="hero-facts" aria-label="The riverfront">
          <p><strong>11.25 km</strong> of landscaped riverfront runs through the city.</p>
          <p>Plot allotted by the Sabarmati Riverfront Development Corporation.</p>
        </aside>
      </div>
    </section>
  )
}
