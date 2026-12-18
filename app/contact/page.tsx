'use client'
import { useState } from 'react'
import Link from 'next/link'
import InnerHeader from '@/components/InnerHeader'
import Breadcrumb from '@/components/Breadcrumb'
import { Footer } from '@/components/sections/Static'

const SPACES = ['Offices', 'High-street Retail', 'Terrace Dining', 'Multiple / All', 'General enquiry']

type F = { name: string; company: string; email: string; phone: string; space: string; size: string; message: string; consent: boolean }

function ContactForm() {
  const [form, setForm] = useState<F>({ name: '', company: '', email: '', phone: '', space: '', size: '', message: '', consent: false })
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')

  const set = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('busy')
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, company_website: '' }),
      })
      setStatus(res.ok ? 'done' : 'error')
    } catch { setStatus('error') }
  }

  if (status === 'done') return (
    <div className="contact-success">
      <div className="contact-check">✓</div>
      <h3>Enquiry received</h3>
      <p>Our team will contact you within one business day with the information you need.</p>
    </div>
  )

  return (
    <form onSubmit={submit} className="contact-form" noValidate>
      <div className="cf-row">
        <div className="cf-f">
          <label htmlFor="cf-name">Your name *</label>
          <input id="cf-name" type="text" required placeholder="Full name" value={form.name} onChange={set('name')} />
        </div>
        <div className="cf-f">
          <label htmlFor="cf-company">Company</label>
          <input id="cf-company" type="text" placeholder="Company name" value={form.company} onChange={set('company')} />
        </div>
      </div>
      <div className="cf-row">
        <div className="cf-f">
          <label htmlFor="cf-email">Email address *</label>
          <input id="cf-email" type="email" required placeholder="you@company.com" value={form.email} onChange={set('email')} />
        </div>
        <div className="cf-f">
          <label htmlFor="cf-phone">Phone number *</label>
          <input id="cf-phone" type="tel" required placeholder="+91 98765 43210" value={form.phone} onChange={set('phone')} />
        </div>
      </div>
      <div className="cf-row">
        <div className="cf-f">
          <label htmlFor="cf-space">Space I'm interested in</label>
          <select id="cf-space" value={form.space} onChange={set('space')}>
            <option value="">Select type</option>
            {SPACES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="cf-f">
          <label htmlFor="cf-size">Approximate size needed</label>
          <input id="cf-size" type="text" placeholder="e.g. 5,000 sq ft" value={form.size} onChange={set('size')} />
        </div>
      </div>
      <div className="cf-f">
        <label htmlFor="cf-message">Message</label>
        <textarea id="cf-message" rows={4} placeholder="Tell us more about your requirement…" value={form.message} onChange={set('message')} />
      </div>
      <label className="cf-consent">
        <input type="checkbox" required checked={form.consent} onChange={set('consent')} />
        <span>I agree to be contacted about this project by the sales team via call, SMS and email.</span>
      </label>
      {status === 'error' && <p className="cf-err">Something went wrong. Please try again or call us directly.</p>}
      <button type="submit" className="btn solid cf-btn" disabled={status === 'busy'}>
        {status === 'busy' ? 'Sending…' : 'Send Enquiry'}
      </button>
    </form>
  )
}

export default function ContactPage() {
  return (
    <>
      <InnerHeader />
      <main className="inner-page">
        {/* Contact page doesn't need extra schema — LocalBusiness is on home */}

        <section className="ip-hero">
          <div className="wrap">
            <Breadcrumb crumbs={[{ label: 'Contact & Enquiry' }]} />
            <h1 className="ip-h1">Get in Touch</h1>
            <p className="ip-lead">Fill in the form below and our sales team will respond within one business day with floor plans, current availability and site-visit scheduling for The Opportunity Pier.</p>
          </div>
        </section>

        <section className="ip-section wrap">
          <div className="contact-grid">
            <div className="contact-left">
              <h2 className="ip-h2">Send an enquiry</h2>
              <ContactForm />
            </div>
            <aside className="contact-right">
              <div className="contact-info-card">
                <h3>The Opportunity Pier</h3>
                <p>Sabarmati Riverfront<br />Ahmedabad, Gujarat, India</p>
                <div className="contact-info-divider" />
                <h4>Quick links</h4>
                <ul>
                  <li><Link href="/offices">Office spaces</Link></li>
                  <li><Link href="/retail">Retail & dining spaces</Link></li>
                  <li><Link href="/location">Location & directions</Link></li>
                  <li><Link href="/about">About the project</Link></li>
                </ul>
                <div className="contact-info-divider" />
                <p className="contact-note">We respond to all enquiries within one business day. Floor plans, availability and pricing are shared only with verified registered enquirers.</p>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
