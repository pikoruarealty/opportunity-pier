'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import InnerHeader from '@/components/InnerHeader'
import Breadcrumb from '@/components/Breadcrumb'
import OtpStep from '@/components/OtpStep'
import type { EnquiryErrors } from '@/lib/enquiry'
import { useEnquiry } from '@/lib/useEnquiry'
import { Footer } from '@/components/sections/Static'

/* Label shown here, and the interest name the enquiry API and CRM know. */
const SPACES: Record<string, string> = {
  Offices: 'Office spaces', 'High-street Retail': 'High-street retail', 'Terrace Dining': 'Terrace dining', 'Multiple / All': 'Not sure yet', 'General enquiry': 'Not sure yet',
}

type F = { name: string; company: string; email: string; phone: string; space: string; size: string; message: string; consent: boolean }

function ContactForm() {
  const [form, setForm] = useState<F>({ name: '', company: '', email: '', phone: '', space: '', size: '', message: '', consent: false })
  const flow = useEnquiry()
  const { errors } = flow

  const set = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const { company, space, ...rest } = form
    flow.submit({
      ...rest, interest: SPACES[space] ?? 'Not sure yet', company_website: '',
      message: [company.trim() && `Company: ${company.trim()}`, space && `Interested in: ${space}`, form.message].filter(Boolean).join('\n'),
    })
  }
  useEffect(() => {
    const first = Object.keys(errors)[0]
    if (first && flow.step === 'form') document.getElementById(`cf-${first}`)?.focus()
  }, [errors, flow.step])
  const a = (k: keyof EnquiryErrors) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `cf-${k}-e` : undefined })
  const err = (k: keyof EnquiryErrors) => errors[k] && <p className="err" id={`cf-${k}-e`}>{errors[k]}</p>

  if (flow.step === 'otp') return <OtpStep flow={flow} />
  if (flow.step === 'sent') return (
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
          <input id="cf-name" type="text" required placeholder="Full name" value={form.name} onChange={set('name')} autoComplete="name" maxLength={100} {...a('name')} />
          {err('name')}
        </div>
        <div className="cf-f">
          <label htmlFor="cf-company">Company</label>
          <input id="cf-company" type="text" placeholder="Company name" value={form.company} onChange={set('company')} />
        </div>
      </div>
      <div className="cf-row">
        <div className="cf-f">
          <label htmlFor="cf-email">Email address *</label>
          <input id="cf-email" type="email" required placeholder="you@company.com" value={form.email} onChange={set('email')} autoComplete="email" maxLength={160} {...a('email')} />
          {err('email')}
        </div>
        <div className="cf-f">
          <label htmlFor="cf-phone">Mobile number *</label>
          <input id="cf-phone" type="tel" required placeholder="Your mobile number" value={form.phone} onChange={set('phone')} autoComplete="tel" maxLength={24} {...a('phone')} />
          {err('phone') || <p className="phone-hint">Outside India? Start with your country code, such as +1 or +971.</p>}
        </div>
      </div>
      <div className="cf-row">
        <div className="cf-f">
          <label htmlFor="cf-space">Space I'm interested in</label>
          <select id="cf-space" value={form.space} onChange={set('space')}>
            <option value="">Select type</option>
            {Object.keys(SPACES).map(s => <option key={s} value={s}>{s}</option>)}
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
        <input id="cf-consent" type="checkbox" required checked={form.consent} onChange={set('consent')} {...a('consent')} />
        <span>I agree to be contacted about this project by the sales team via call, SMS and email.</span>
      </label>
      {err('consent')}
      {flow.error && <p className="cf-err" role="alert">{flow.error}</p>}
      <button type="submit" className="btn solid cf-btn" disabled={flow.busy}>
        {flow.busy ? 'Please wait…' : 'Verify & Send Enquiry'}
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
