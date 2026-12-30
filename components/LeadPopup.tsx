'use client'
import { useEffect, useRef, useState } from 'react'
import type { EnquiryErrors } from '@/lib/enquiry'
import { useEnquiry } from '@/lib/useEnquiry'
import OtpStep from './OtpStep'

/* ─── Budget options per property + transaction ─── */
const BUDGETS: Record<string, Record<string, string[]>> = {
  Office: {
    Buy: ['₹1 Cr – ₹2 Cr', '₹3 Cr – ₹4 Cr', '₹5 Cr – ₹7 Cr', '₹8 Cr – ₹10 Cr', '₹10 Cr – ₹13 Cr', '₹14 Cr+'],
    Lease: ['₹50k – ₹1 L/mo', '₹1 L – ₹2 L/mo', '₹2 L – ₹4 L/mo', '₹4 L – ₹8 L/mo', '₹8 L+/mo'],
  },
  Showroom: {
    Buy: ['₹1 Cr – ₹2 Cr', '₹2 Cr – ₹3.5 Cr', '₹3.5 Cr – ₹5 Cr', '₹5 Cr – ₹8 Cr', '₹8 Cr+'],
    Lease: ['₹30k – ₹60k/mo', '₹60k – ₹1 L/mo', '₹1 L – ₹2 L/mo', '₹2 L+/mo'],
  },
  'Rooftop Café': {
    Buy: ['₹2 Cr – ₹4 Cr', '₹4 Cr – ₹6 Cr', '₹6 Cr – ₹8 Cr', '₹8 Cr+'],
    Lease: ['₹1 L – ₹2 L/mo', '₹2 L – ₹3.5 L/mo', '₹3.5 L+/mo'],
  },
}

/* The enquiry API and CRM only know the website form's interest names. */
const INTEREST: Record<string, string> = { Office: 'Office spaces', Showroom: 'High-street retail', 'Rooftop Café': 'Terrace dining' }

const DEFAULT_BUDGET = ['Below ₹1 Cr', '₹1 Cr – ₹3 Cr', '₹3 Cr – ₹6 Cr', '₹6 Cr+', 'Flexible / TBD']

type Qual = {
  propertyType: string; transaction: string; budget: string; area: string
  employees: string; fbExperience: string
}
const EMPTY: Qual = { propertyType: '', transaction: '', budget: '', area: '', employees: '', fbExperience: '' }

/* ─── Chip group ─── */
function Chips({ opts, val, set }: { opts: string[]; val: string; set: (v: string) => void }) {
  return (
    <div className="lp-chips">
      {opts.map(o => (
        <button key={o} type="button" className={`lp-chip${val === o ? ' active' : ''}`} onClick={() => set(o)}>
          {o}
        </button>
      ))}
    </div>
  )
}

/* ─── Progress bar ─── */
function Bar({ step, total }: { step: number; total: number }) {
  return (
    <div className="lp-bar-wrap" aria-hidden="true">
      <div className="lp-bar-fill" style={{ width: `${Math.round((step / total) * 100)}%` }} />
      <span className="lp-bar-label">Step {step} of {total}</span>
    </div>
  )
}

/* ─── Main ─── */
type Step = 'q1' | 'q2' | 'q3' | 'contact' | 'otp' | 'done'
const FLOW: Step[] = ['q1', 'q2', 'q3', 'contact', 'otp', 'done']

export default function LeadPopup() {
  const [show, setShow]     = useState(false)
  const [page, setStep]     = useState<Step>('q1')
  const [q, setQ]           = useState<Qual>(EMPTY)
  const [name, setName]     = useState('')
  const [phone, setPhone]   = useState('')
  const [email, setEmail]   = useState('')
  const flow = useEnquiry(() => setTimeout(() => setShow(false), 9000))
  const { errors } = flow
  const nameRef             = useRef<HTMLInputElement>(null)

  // From the contact step on, the shared enquiry flow decides what is shown.
  const step: Step = page === 'contact' ? (flow.step === 'form' ? 'contact' : flow.step === 'otp' ? 'otp' : 'done') : page

  const card = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const done = () => { try { const t = Number(localStorage.getItem('lp-done')); return t > 0 && Date.now() - t < 30 * 864e5 } catch { return false } }
    if (done()) return
    const t = setTimeout(() => { if (!done()) setShow(true) }, 12000)
    const sent = () => { clearTimeout(t); setShow(false) }
    // Never cover the enquiry form while someone is filling it in.
    const started = () => clearTimeout(t)
    addEventListener('enquiry-sent', sent)
    addEventListener('enquiry-started', started)
    return () => { clearTimeout(t); removeEventListener('enquiry-sent', sent); removeEventListener('enquiry-started', started) }
  }, [])

  /* The popup is required: keep keyboard focus inside it. */
  useEffect(() => {
    if (!show) return
    const el = card.current
    const focusables = () => Array.from(el?.querySelectorAll<HTMLElement>('button:not([disabled]), input, select, textarea, a[href]') ?? [])
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const f = focusables(); if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [show])

  useEffect(() => {
    if (show && step !== 'contact' && step !== 'otp') setTimeout(() => card.current?.querySelector<HTMLElement>('.lp-title')?.focus(), 60)
  }, [show, step])

  useEffect(() => {
    if (!show) return
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [show])

  useEffect(() => {
    if (step !== 'contact') return
    const t = setTimeout(() => nameRef.current?.focus(), 200)
    return () => clearTimeout(t)
  }, [step])
  useEffect(() => {
    const first = Object.keys(errors)[0]
    if (!first || step !== 'contact') return
    const t = setTimeout(() => document.getElementById(`lp-${first}`)?.focus(), 220)
    return () => clearTimeout(t)
  }, [step, errors])

  const qset = (k: keyof Qual) => (v: string) => setQ(p => ({ ...p, [k]: v }))

  function next() { const i = FLOW.indexOf(step); if (i < FLOW.length - 1) setStep(FLOW[i + 1]) }
  function back() { const i = FLOW.indexOf(step); if (i > 0) setStep(FLOW[i - 1]) }

  const budgetOpts = (() => {
    const bt = BUDGETS[q.propertyType]
    if (!bt) return DEFAULT_BUDGET
    if (q.transaction === 'Buy') return bt['Buy'] ?? DEFAULT_BUDGET
    if (q.transaction === 'Lease') return bt['Lease'] ?? DEFAULT_BUDGET
    return DEFAULT_BUDGET
  })()

  function submit(e: React.FormEvent) {
    e.preventDefault()
    flow.submit({
      name, phone, email,
      interest: INTEREST[q.propertyType] ?? 'Not sure yet',
      size: q.area || '',
      message: [
        `Space: ${q.propertyType}`, `Transaction: ${q.transaction}`,
        `Budget: ${q.budget}`, `Area: ${q.area}`,
        q.employees ? `Employees: ${q.employees}` : '',
        q.fbExperience ? `F&B: ${q.fbExperience}` : '',
      ].filter(Boolean).join('\n'),
      consent: true, company_website: '',
    })
  }
  const a = (k: keyof EnquiryErrors) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `lp-${k}-e` : undefined })
  const errFor = (k: keyof EnquiryErrors) => errors[k] && <p className="err" id={`lp-${k}-e`}>{errors[k]}</p>

  if (!show) return null

  const stepIdx = FLOW.indexOf(step)

  return (
    <div className="lp-backdrop" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="lp-title">
      <div className="lp-card lp-card-smart" ref={card}>

        {/* Top brand bar */}
        <div className="lp-topbar">
          <img src="/brand/emblem-gold.svg" width={22} height={22} alt="" />
          <span className="lp-topbar-name">The Opportunity Pier</span>
          <span className="lp-topbar-loc">Sabarmati Riverfront, Ahmedabad</span>
        </div>

        {/* Progress */}
        {step !== 'done' && <Bar step={stepIdx + 1} total={FLOW.length - 1} />}

        <div className="lp-smart-body">

          {/* Q1 — Property type */}
          {step === 'q1' && (
            <div className="lp-step lp-step-enter">
              <p className="lp-qnum">Question 1 of 3</p>
              <h2 id="lp-title" className="lp-title" tabIndex={-1}>What type of space are you looking for?</h2>
              <Chips opts={['Office', 'Showroom', 'Rooftop Café']} val={q.propertyType}
                set={v => { qset('propertyType')(v); qset('budget')('') }} />
              <div className="lp-nav">
                <span /><button className="lp-btn lp-btn-sm" type="button" disabled={!q.propertyType} onClick={next}>Next →</button>
              </div>
            </div>
          )}

          {/* Q2 — Buy / Lease + conditional */}
          {step === 'q2' && (
            <div className="lp-step lp-step-enter">
              <p className="lp-qnum">Question 2 of 3</p>
              <h2 className="lp-title" tabIndex={-1}>Are you looking to buy or lease?</h2>
              <Chips opts={['Buy', 'Lease', 'Open to both']} val={q.transaction}
                set={v => { qset('transaction')(v); qset('budget')('') }} />
              {q.propertyType === 'Office' && (
                <div className="lp-cond">
                  <p className="lp-cond-label">How many people will use the office?</p>
                  <Chips opts={['1 – 10', '11 – 25', '26 – 50', '51 – 100', '100+']} val={q.employees} set={qset('employees')} />
                </div>
              )}
              {q.propertyType === 'Rooftop Café' && (
                <div className="lp-cond">
                  <p className="lp-cond-label">Do you have F&amp;B / restaurant experience?</p>
                  <Chips opts={['Yes, existing operator', 'New venture', 'Investment only']} val={q.fbExperience} set={qset('fbExperience')} />
                </div>
              )}
              <div className="lp-nav">
                <button className="lp-back" type="button" onClick={back}>← Back</button>
                <button className="lp-btn lp-btn-sm" type="button" disabled={!q.transaction} onClick={next}>Next →</button>
              </div>
            </div>
          )}

          {/* Q3 — Budget + Area */}
          {step === 'q3' && (
            <div className="lp-step lp-step-enter">
              <p className="lp-qnum">Question 3 of 3</p>
              <h2 className="lp-title" tabIndex={-1}>What is your {q.transaction === 'Lease' ? 'monthly rental' : 'investment'} budget?</h2>
              <Chips opts={budgetOpts} val={q.budget} set={qset('budget')} />
              <div className="lp-cond">
                <p className="lp-cond-label">Approximate area needed?</p>
                <Chips opts={['Below 500 sq ft', '500 – 1,000 sq ft', '1,000 – 2,000 sq ft', '2,000 – 5,000 sq ft', '5,000+ sq ft']}
                  val={q.area} set={qset('area')} />
              </div>
              <div className="lp-nav">
                <button className="lp-back" type="button" onClick={back}>← Back</button>
                <button className="lp-btn lp-btn-sm" type="button" disabled={!q.budget} onClick={next}>Enter Details →</button>
              </div>
            </div>
          )}

          {/* Contact details */}
          {step === 'contact' && (
            <div className="lp-step lp-step-enter">
              <p className="lp-tag-inline">Almost done</p>
              <h2 className="lp-title">Your contact details</h2>
              <p className="lp-sub">We'll send an OTP to verify your details before sharing floor plans &amp; availability.</p>
              <form className="lp-form" noValidate onSubmit={submit}>
                <div className="lp-f">
                  <label htmlFor="lp-name">Full name *</label>
                  <input ref={nameRef} id="lp-name" type="text" required placeholder="Your name" value={name} onChange={e => setName(e.target.value)} autoComplete="name" maxLength={100} {...a('name')} />
                  {errFor('name')}
                </div>
                <div className="lp-f">
                  <label htmlFor="lp-phone">Mobile number *</label>
                  <input id="lp-phone" type="tel" required placeholder="Your mobile number" value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" maxLength={24} {...a('phone')} />
                  {errFor('phone') || <p className="phone-hint">Outside India? Start with your country code, such as +1 or +971.</p>}
                </div>
                <div className="lp-f">
                  <label htmlFor="lp-email">Email *</label>
                  <input id="lp-email" type="email" required placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" maxLength={160} {...a('email')} />
                  {errFor('email')}
                </div>
                {flow.error && <p className="lp-err" role="alert">{flow.error}</p>}
                <button className="lp-btn" type="submit" disabled={flow.busy}>
                  {flow.busy ? <><span className="lp-spinner" /> Please wait…</> : 'Get OTP →'}
                </button>
                <p className="lp-legal">By submitting you agree to be contacted by our sales team. <a href="/privacy" target="_blank" rel="noopener">Privacy notice</a></p>
              </form>
              <button className="lp-back lp-back-sm" type="button" onClick={back}>← Edit my answers</button>
            </div>
          )}

          {/* OTP */}
          {step === 'otp' && <div className="lp-step lp-step-enter"><OtpStep flow={flow} /></div>}

          {/* Done */}
          {step === 'done' && (
            <div className="lp-step lp-step-enter lp-done-step">
              <div className="lp-check-wrap">
                <svg className="lp-check-svg" viewBox="0 0 52 52" fill="none" aria-hidden="true">
                  <circle className="lp-check-circle" cx="26" cy="26" r="24" stroke="currentColor" strokeWidth="2" />
                  <path className="lp-check-tick" d="M14 27l8 8 16-16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h2 className="lp-title" tabIndex={-1}>Thank you, {name.trim().split(' ')[0]}.</h2>
              <p className="lp-sub lp-done-sub">Your details are verified and your enquiry is with our team.</p>
              <ol className="lp-next">
                <li><span>1</span>A property consultant calls you on the number you gave.</li>
                <li><span>2</span>We share floor plans, availability and pricing for your space.</li>
                <li><span>3</span>We arrange a visit to the site at a time that suits you.</li>
              </ol>
              <button className="lp-btn" type="button" onClick={() => { document.body.style.overflow = ''; setShow(false) }}>Continue to the website →</button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
