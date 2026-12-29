'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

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
  const [open, setOpen] = useState(false)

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
      <Link className="header-cta" href="/contact">Enquire Now</Link>
      <button type="button" className="menu-btn" onClick={() => setOpen(true)} aria-expanded={open}>Menu</button>

      {open && (
        <dialog open className="menu" aria-label="Menu">
          <div className="menu-top">
            <img src="/brand/logo-horizontal-gold.svg" width={940} height={176} alt="" />
            <button type="button" onClick={() => setOpen(false)}>Close</button>
          </div>
          <nav aria-label="Mobile">
            {NAV.map(n => <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</Link>)}
            <Link href="/contact" onClick={() => setOpen(false)}>Enquire Now</Link>
          </nav>
        </dialog>
      )}
    </header>
  )
}
