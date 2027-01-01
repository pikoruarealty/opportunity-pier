'use client'
import { useRef, useState, type KeyboardEvent } from 'react'
import EnquireAbout from '@/components/EnquireAbout'
import Pic from '@/components/Pic'
import { gallery } from '@/lib/content'

export default function Gallery() {
  const box = useRef<HTMLDialogElement>(null)
  const touch = useRef(0)
  const [at, setAt] = useState<number | null>(null)
  const open = (k: number) => { setAt(k); box.current?.showModal() }
  const step = (d: number) => setAt((k) => ((k ?? 0) + d + gallery.length) % gallery.length)
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
  }
  const g = at === null ? null : gallery[at]
  return (
    <section id="gallery" className="gallery light">
      <div className="wrap">
        <p className="eyebrow">Gallery</p>
        <h2 data-lines>The building, up close.</h2>
        <ul className="tiles">
          {gallery.map((i, k) => (
            <li key={i.src} className={`tile t-${i.src}`} data-reveal>
              <button type="button" onClick={() => open(k)} aria-label={`Open image: ${i.cap}`}>
                <Pic name={i.src} w={i.w} h={i.h} alt="" sizes="(max-width: 899px) 100vw, 60vw" />
              </button>
              <p>{i.cap}</p>
            </li>
          ))}
        </ul>
        <EnquireAbout />
      </div>
      <dialog ref={box} className="viewer" data-lenis-prevent aria-label="Image gallery" onKeyDown={onKey} onClose={() => setAt(null)}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
        onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1) }}>
        {g && (
          <div className="viewer-in">
            <div className="viewer-bar"><p aria-live="polite">{g.cap}. Image {at! + 1} of {gallery.length}</p><button type="button" onClick={() => box.current?.close()}>Close</button></div>
            <img key={g.src} src={`/img/${g.src}-l.webp`} width={g.w} height={g.h} alt={g.alt} />
            <div className="viewer-nav"><button type="button" onClick={() => step(-1)}>Previous</button><button type="button" onClick={() => step(1)}>Next</button></div>
          </div>
        )}
      </dialog>
    </section>
  )
}
