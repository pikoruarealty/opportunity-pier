'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef } from 'react'
import MenuIcon from './MenuIcon'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/offices', label: 'Offices' },
  { href: '/retail', label: 'Retail' },
  { href: '/price-and-floor-plans', label: 'Price & Plans' },
  { href: '/location', label: 'Location' },
  { href: '/about', label: 'About' },
]

export default function InnerHeader() {
  const path = usePathname()
  const menu = useRef<HTMLDialogElement>(null)
  const close = () => menu.current?.close()

  return (
    <header className="header" style={{ position: 'sticky', background: 'var(--navy)', borderBottom: '1px solid rgb(217 180 95 / .15)' }}>
      <Link href="/" className="logo">
        <img src="/brand/logo-horizontal-gold.svg" width={940} height={176} alt="The Opportunity Pier — home" />
      </Link>
      <nav aria-label="Main" className="inner-nav">
        {NAV.map(n => (
          <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined}>{n.label}</Link>
        ))}
      </nav>
      <Link className="header-cta" href="/contact#enquiry-form">Enquire Now</Link>
      <button type="button" className="menu-btn" aria-label="Menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}><MenuIcon /></button>

      {/* showModal, not the open attribute: an open dialog without it sits inside the page, scrolls away and covers the form. */}
      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="menu-top">
          <img src="/brand/logo-horizontal-gold.svg" width={940} height={176} alt="" />
          <button type="button" aria-label="Close" onClick={close}><MenuIcon close /></button>
        </div>
        <nav aria-label="Mobile">
          {NAV.map(n => <Link key={n.href} href={n.href} onClick={close}>{n.label}</Link>)}
          <Link href="/contact#enquiry-form" onClick={close}>Enquire Now</Link>
        </nav>
      </dialog>
    </header>
  )
}
