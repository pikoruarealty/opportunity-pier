'use client'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { smooth } from '@/lib/lenis'
import type { SceneHandle } from './Scene'
import { HOLD, PHASES, clamp, progressForPhase, stateAt } from './timeline'

const Scene = dynamic(() => import('./Scene'), { ssr: false })

type Mode = 'poster' | 'webgl' | 'images'

function hasWebGL2() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

/** Stills rendered from the scene itself, in three crops, so the hand-over to WebGL is invisible. */
function Still({ n, alt, priority }: { n: number; alt: string; priority?: boolean }) {
  return (
    <picture>
      <source media="(max-aspect-ratio: 999/1000)" srcSet={`/hero/tall${n}.webp`} width={1036} height={1757} />
      <source media="(max-aspect-ratio: 1672/1000)" srcSet={`/hero/mid${n}.webp`} width={1672} height={1672} />
      <img className="hero-frame" src={`/hero/wide${n}.webp`} width={2272} height={1000} alt={alt} decoding="async" fetchPriority={priority ? 'high' : undefined} style={priority ? undefined : { opacity: 0 }} />
    </picture>
  )
}

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const shade = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const stack = useRef<HTMLDivElement>(null)
  const nowRef = useRef<HTMLParagraphElement>(null)
  const handle = useRef<SceneHandle>({ progress: 0, invalidate: () => {} })
  const prevPhase = useRef(-1)
  const imgs = useRef<HTMLElement[]>([])
  const [mode, setMode] = useState<Mode>('poster')
  const [small, setSmall] = useState(false)
  const [ready, setReady] = useState(false)
  const [phase, setPhase] = useState(0)
  const [still, setStill] = useState(false)
  const onReady = useCallback(() => setReady(true), [])

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setStill(motion.matches)
    sync()
    motion.addEventListener('change', sync)
    setSmall(innerWidth < 900)
    const params = new URLSearchParams(location.search)
    const start = () => setMode(hasWebGL2() && !params.has('nogl') ? 'webgl' : 'images')
    // Let the headline and poster paint before the 3D code is fetched.
    const idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(start, { timeout: 900 }) : setTimeout(start, 250) as unknown as number
    return () => {
      motion.removeEventListener('change', sync)
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle)
      else clearTimeout(idle)
    }
  }, [])

  // Animate label children when phase integer changes
  useEffect(() => {
    if (still || phase === prevPhase.current || !nowRef.current) return
    prevPhase.current = phase
    const children = nowRef.current.children
    if (!children.length) return
    gsap.fromTo(
      children,
      { opacity: 0, y: 14, filter: 'blur(4px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out', stagger: 0.07, overwrite: 'auto' }
    )
  }, [phase, still])

  const show = useCallback((p: number) => {
    handle.current.progress = p
    handle.current.invalidate()
    const st = stateAt(p)
    setPhase(st.phase)
    if (bar.current) bar.current.style.transform = `scaleX(${clamp(p / (1 - HOLD))})`
    imgs.current.forEach((img, k) => {
      img.style.opacity = String(k <= st.i ? 1 : k === st.i + 1 ? st.t : 0)
    })
  }, [])

  useEffect(() => {
    imgs.current = stack.current ? Array.from(stack.current.querySelectorAll<HTMLElement>('img')) : []
    show(handle.current.progress)
  }, [mode, show])

  useGSAP(() => {
    if (still) return
    const state = { p: 0 }
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true },
    })
    tl.to(state, { p: 1, duration: 1, onUpdate: () => show(state.p) }, 0)
      .to('[data-line]', { yPercent: -115, duration: 0.05, stagger: 0.01, ease: 'power1.in' }, 0.035)
      .to('[data-follow]', { autoAlpha: 0, duration: 0.035 }, 0.035)
      .to(shade.current, { autoAlpha: 0, duration: 0.06 }, 0.055)
      .fromTo('.day-now', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, 0.105)
    return () => { ScrollTrigger.refresh() }
  }, { scope: root, dependencies: [still], revertOnUpdate: true })

  const goTo = (k: number) => {
    if (still) return show(progressForPhase(k))
    const el = root.current!
    const top = el.offsetTop + progressForPhase(k) * (el.offsetHeight - innerHeight)
    if (smooth.current) smooth.current.scrollTo(top, { duration: 1.8 })
    else scrollTo({ top, behavior: 'smooth' })
  }

  return (
    <section ref={root} className="hero" id="top" data-still={still || undefined} aria-label="The Opportunity Pier, from sunrise to night">
      <div className="hero-stage">
        <Still n={1} priority alt="Architectural representation of The Opportunity Pier: a long glazed tower with sweeping copper bands above a planted retail base, at sunrise" />
        {mode === 'images' && (
          <div ref={stack} aria-hidden="true">{PHASES.map((p, k) => <Still key={p.label} n={k + 1} alt="" />)}</div>
        )}
        {mode === 'webgl' && (
          <div className="hero-canvas" data-ready={ready || undefined}>
            <Scene handle={handle} small={small} onReady={onReady} />
          </div>
        )}
        <div ref={shade} className="hero-shade" aria-hidden="true" />
        <div className="hero-aura" data-phase={phase} aria-hidden="true" />
        <ul className="hero-particles" aria-hidden="true">{[0,1,2,3,4,5,6,7].map(i=><li key={i}/>)}</ul>
        <div className="hero-copy">
          <h1>
            <span className="clip"><span data-line><span className="rise">Every business has an address.</span></span></span>
            <span className="clip"><span data-line><span className="rise" style={{ animationDelay: '.12s' }}>Very few have a view.</span></span></span>
          </h1>
          <div data-follow className="hero-follow">
            <p>The Opportunity Pier, Sabarmati Riverfront, Ahmedabad.</p>
            <div className="hero-actions">
              <a className="btn solid" href="#project">Discover the Opportunity</a>
              <a className="btn line" href="#enquire">Enquire Now</a>
            </div>
          </div>
        </div>
        <p ref={nowRef} className="day-now" data-dark={phase > 3 || undefined}>
          <strong>{PHASES[phase].label}</strong>
          <span>{PHASES[phase].line}</span>
        </p>
        <nav className="day" aria-label="Time of day">
          <div className="day-track"><span ref={bar} /></div>
          <ol>
            {PHASES.map((p, k) => (
              <li key={p.label}><button type="button" onClick={() => goTo(k)} aria-current={phase === k ? 'step' : undefined}>{p.label}</button></li>
            ))}
          </ol>
          <p className="day-hint">{still ? 'Choose a time of day' : 'Scroll through the day'}</p>
        </nav>
      </div>
    </section>
  )
}
