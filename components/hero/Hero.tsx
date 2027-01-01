'use client'
import { useEffect, useRef, useState } from 'react'

/** Same limits as the <picture> below: phones, upright tablets, everything else. */
const PHONE = '(max-aspect-ratio: 5/8)', UPRIGHT = '(max-aspect-ratio: 1/1)'

const HOLD = 700, FADE = 1000

/** The building from dawn to night: a 5 second film in a loop. Each night melts into the picture of the morning underneath, where the film starts again. */
export default function Hero() {
  const film = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  // No film (reduced motion, battery saver, no connection): show the picture the film would end on.
  const [rest, setRest] = useState(false)
  // The scroll sign waits for the first end of the film and leaves as soon as someone scrolls.
  const [ended, setEnded] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 30)
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    // On a slow connection the film may never reach its end.
    const late = setTimeout(() => setEnded(true), 9000)
    return () => { removeEventListener('scroll', onScroll); clearTimeout(late) }
  }, [])

  useEffect(() => {
    const v = film.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setRest(true); return }
    let live = true, fading = false, seen = true, timer = 0
    const failed = () => { if (live) setRest(true) }
    // Pausing a film that is about to start is no failure.
    const play = () => { if (seen && !fading && !document.hidden) v.play().catch((e) => { if (e.name !== 'AbortError') failed() }) }
    const again = () => {
      fading = true
      setEnded(true)
      timer = window.setTimeout(() => {
        setPlaying(false)
        timer = window.setTimeout(() => {
          v.addEventListener('seeked', () => { fading = false; play() }, { once: true })
          v.currentTime = 0
        }, FADE + 60)
      }, HOLD)
    }
    v.muted = true
    v.src = `/video/hero-${matchMedia(PHONE).matches ? 'phone' : matchMedia(UPRIGHT).matches ? 'tablet' : 'wide'}.mp4`
    v.addEventListener('error', failed)
    v.addEventListener('ended', again)
    play()
    // Nobody is looking: no need to spend battery on it.
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) play(); else v.pause() })
    io.observe(v)
    document.addEventListener('visibilitychange', play)
    return () => { live = false; clearTimeout(timer); io.disconnect(); document.removeEventListener('visibilitychange', play); v.removeEventListener('error', failed); v.removeEventListener('ended', again) }
  }, [])

  const end = rest ? 'last' : 'first'
  return (
    <section className="hero" id="top" aria-label="The Opportunity Pier, Ahmedabad">
      <picture>
        <source media={PHONE} srcSet={`/video/hero-phone-${end}.webp`} />
        <source media={UPRIGHT} srcSet={`/video/hero-tablet-${end}.webp`} />
        <img className="hero-film" src={`/video/hero-wide-${end}.webp`} width={1280} height={720} fetchPriority="high" alt="Architectural representation of The Opportunity Pier: a long glazed tower with sweeping copper bands above a planted retail base" />
      </picture>
      <video ref={film} className="hero-film" data-on={(playing && !rest) || undefined} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(true)} />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-copy">
        <h1>
          <span className="hero-line rise">The first private commercial <br />development on the <br />Sabarmati Riverfront</span>
        </h1>
        <div className="hero-follow">
          <p>The Opportunity Pier stands directly on the waterfront in Ahmedabad, with the river in view from every floor.</p>
          <a className="btn solid" href="#enquire">Enquire Now</a>
        </div>
      </div>
      <aside className="hero-facts" aria-label="The riverfront">
        <p><strong>11.25 km</strong> of landscaped riverfront runs through the city.</p>
        <p>Plot allotted by the Sabarmati Riverfront Development Corporation.</p>
      </aside>
      <a className="hero-scroll" href="#project" data-show={((ended || rest) && !scrolled) || undefined}>
        Scroll down
        <svg width="20" height="26" viewBox="0 0 20 26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 2v21M3 16l7 7 7-7" /></svg>
      </a>
    </section>
  )
}
