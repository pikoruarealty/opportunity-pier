'use client'
import { useEffect, useRef, useState } from 'react'

const links = [['#project', 'Project'], ['#river', 'Riverfront'], ['#architecture', 'Architecture'], ['#spaces', 'Spaces'], ['#location', 'Location'], ['#gallery', 'Gallery'], ['#developers', 'Developers']] as const

export default function Header() {
  const [solid, setSolid] = useState(false)
  const menu = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const hero = document.getElementById('top')!
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), { rootMargin: '-72px 0px 0px 0px' })
    io.observe(hero)
    return () => io.disconnect()
  }, [])
  const close = () => menu.current?.close()
  return (
    <header className="header" data-solid={solid || undefined}>
      <a href="#top" className="logo"><img src="/brand/logo-horizontal-gold.svg" width={940} height={176} alt="The Opportunity Pier, back to top" /></a>
      <nav aria-label="Main">{links.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</nav>
      <a className="header-cta" href="#enquire">Enquire Now</a>
      <button type="button" className="menu-btn" onClick={() => menu.current?.showModal()}>Menu</button>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="menu-top">
          <img src="/brand/logo-horizontal-gold.svg" width={940} height={176} alt="" />
          <button type="button" onClick={close}>Close</button>
        </div>
        <nav aria-label="Mobile">{links.map(([h, l]) => <a key={h} href={h} onClick={close}>{l}</a>)}<a href="#enquire" onClick={close}>Enquire Now</a></nav>
      </dialog>
    </header>
  )
}
