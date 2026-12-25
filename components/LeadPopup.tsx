'use client'
import { useCallback, useEffect, useRef, useState } from 'react'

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

const DEFAULT_BUDGET = ['Below ₹1 Cr', '₹1 Cr – ₹3 Cr', '₹3 Cr – ₹6 Cr', '₹6 Cr+', 'Flexible / TBD']

type Qual = {
  propertyType: string; transaction: string; budget: string; area: string
  purpose: string; timeline: string; decision: string; siteVisit: string
  employees: string; fbExperience: string; source: string
}
const EMPTY: Qual = { propertyType: '', transaction: '', budget: '', area: '', purpose: '', timeline: '', decision: '', siteVisit: '', employees: '', fbExperience: '', source: '' }

function scoreQ(q: Qual): number {
  let s = 0
  if (q.timeline === 'Within 15 days') s += 25
  else if (q.timeline === 'Within 1 month') s += 20
  else if (q.timeline === 'Within 3 months') s += 14
  else if (q.timeline === 'Within 6 months') s += 7
  if (q.budget) s += 25
  if (q.purpose === 'Own business use' || q.purpose === 'Expanding existing business') s += 20
  else if (q.purpose === 'Company / Client representative') s += 18
  else if (q.purpose === 'Investment / Rental income') s += 14
  else if (q.purpose) s += 5
  if (q.decision === 'Yes, I decide alone') s += 15
  else if (q.decision === 'Joint decision') s += 10
  else if (q.decision === 'Researching for someone else') s += 6
  if (q.propertyType && q.transaction) s += 15
  else if (q.propertyType) s += 7
  return Math.min(100, s)
}

function grade(s: number) {
  if (s >= 75) return 'Hot'
  if (s >= 50) return 'Warm'
  if (s >= 25) return 'Nurture'
  return 'Exploratory'
}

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

/* ─── 6-box OTP ─── */
function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const refs = Array.from({ length: 6 }, () => useRef<HTMLInputElement>(null))
  function handleKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const a = value.split('')
      if (a[i]) { a[i] = ''; onChange(a.join('')) }
      else if (i > 0) { a[i - 1] = ''; onChange(a.join('')); refs[i - 1].current?.focus() }
    }
  }
  function handleChange(i: number, e: React.ChangeEvent<HTMLInputElement>) {
    const ch = e.target.value.replace(/\D/g, '').slice(-1)
    const a = value.padEnd(6, ' ').split('')
    a[i] = ch; onChange(a.join('').trimEnd())
    if (ch && i < 5) refs[i + 1].current?.focus()
  }
  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const d = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    onChange(d); refs[Math.min(d.length, 5)].current?.focus()
  }
  return (
    <div className="lp-otp-row" onPaste={handlePaste}>
      {Array.from({ length: 6 }, (_, i) => (
        <input key={i} ref={refs[i]} type="text" inputMode="numeric" maxLength={1}
          className="lp-otp-box" value={value[i] || ''}
          onChange={e => handleChange(i, e)} onKeyDown={e => handleKey(i, e)}
          onFocus={e => e.target.select()} style={{ animationDelay: `${i * 55}ms` }} />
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
type Step = 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'contact' | 'otp' | 'done'
const FLOW: Step[] = ['q1', 'q2', 'q3', 'q4', 'q5', 'contact', 'otp', 'done']

export default function LeadPopup() {
  const [show, setShow]     = useState(false)
  const [step, setStep]     = useState<Step>('q1')
  const [q, setQ]           = useState<Qual>(EMPTY)
  const [name, setName]     = useState('')
  const [phone, setPhone]   = useState('')
  const [email, setEmail]   = useState('')
  const [otp, setOtp]       = useState('')
  const sidRef = useRef('')
  const [resend, setResend] = useState(0)
  const [busy, setBusy]     = useState(false)
  const [err, setErr]       = useState('')
  const nameRef             = useRef<HTMLInputElement>(null)

  const card = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const done = () => { try { const t = Number(localStorage.getItem('lp-done')); return t > 0 && Date.now() - t < 30 * 864e5 } catch { return false } }
    if (done()) return
    const t = setTimeout(() => { if (!done()) setShow(true) }, 12000)
    const sent = () => { clearTimeout(t); setShow(false) }
    addEventListener('enquiry-sent', sent)
    return () => { clearTimeout(t); removeEventListener('enquiry-sent', sent) }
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
    if (show && step !== 'contact') setTimeout(() => card.current?.querySelector<HTMLElement>('.lp-title')?.focus(), 60)
  }, [show, step])

  useEffect(() => {
    if (!show) return
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [show])

  useEffect(() => {
    if (step === 'contact') setTimeout(() => nameRef.current?.focus(), 200)
  }, [step])

  useEffect(() => {
    if (resend <= 0) return
    const t = setInterval(() => setResend(r => Math.max(0, r - 1)), 1000)
    return () => clearInterval(t)
  }, [resend])

  const qset = (k: keyof Qual) => (v: string) => setQ(p => ({ ...p, [k]: v }))

  function next() { setErr(''); const i = FLOW.indexOf(step); if (i < FLOW.length - 1) setStep(FLOW[i + 1]) }
  function back() { setErr(''); const i = FLOW.indexOf(step); if (i > 0) setStep(FLOW[i - 1]) }

  const budgetOpts = (() => {
    const bt = BUDGETS[q.propertyType]
    if (!bt) return DEFAULT_BUDGET
    if (q.transaction === 'Buy') return bt['Buy'] ?? DEFAULT_BUDGET
    if (q.transaction === 'Lease') return bt['Lease'] ?? DEFAULT_BUDGET
    return DEFAULT_BUDGET
  })()

  async function sendOtp() {
    if (!name.trim() || phone.replace(/\D/g, '').length < 10) {
      setErr('Enter your name and a valid phone number.'); return
    }
    setBusy(true); setErr('')
    try {
      const r = await fetch('/api/otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone }) })
      const d = await r.json()
      if (!r.ok) { setErr(d.error || 'Could not send OTP.'); return }
      sidRef.current = d.sid
      setOtp(''); setResend(30); setStep('otp')
    } catch { setErr('Could not connect.') } finally { setBusy(false) }
  }

  async function doResend() {
    if (resend > 0) return
    setBusy(true)
    try {
      const r = await fetch('/api/otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone }) })
      const d = await r.json()
      if (!r.ok) { setErr(d.error || 'Could not resend OTP.'); return }
      sidRef.current = d.sid
      setOtp(''); setResend(30)
    } catch { setErr('Could not resend.') } finally { setBusy(false) }
  }

  async function verify() {
    if (otp.length < 6) { setErr('Enter all 6 digits.'); return }
    setBusy(true); setErr('')
    try {
      const vr = await fetch('/api/otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, otp, sid: sidRef.current }) })
      const vd = await vr.json()
      if (!vr.ok) { setErr(vd.error || 'Incorrect OTP.'); return }

      const ls = scoreQ(q); const lc = grade(ls)
      const saved = await fetch('/api/enquiry', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, phone, email,
          interest: q.propertyType || 'Offices',
          size: q.area || '',
          message: [
            `[Qualification — ${lc} / ${ls}pts]`,
            `Space: ${q.propertyType}`, `Transaction: ${q.transaction}`,
            `Budget: ${q.budget}`, `Area: ${q.area}`,
            `Purpose: ${q.purpose}`, `Timeline: ${q.timeline}`,
            `Decision: ${q.decision}`, `Site visit: ${q.siteVisit}`,
            q.employees ? `Employees: ${q.employees}` : '',
            q.fbExperience ? `F&B: ${q.fbExperience}` : '',
            `Source: ${q.source}`,
          ].filter(Boolean).join('\n'),
          consent: true, company_website: '', verifyToken: vd.token,
          leadScore: ls, leadCategory: lc,
        }),
      })
      if (!saved.ok) { const sd = await saved.json().catch(() => ({})); setErr(sd.error || 'We could not save your details. Please try again.'); return }
      try { localStorage.setItem('lp-done', String(Date.now())) } catch { /* private mode */ }
      setStep('done')
      setTimeout(() => { document.body.style.overflow = ''; setShow(false) }, 9000)
    } catch { setErr('Something went wrong.') } finally { setBusy(false) }
  }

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
              <p className="lp-qnum">Question 1 of 5</p>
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
              <p className="lp-qnum">Question 2 of 5</p>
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
              <p className="lp-qnum">Question 3 of 5</p>
              <h2 className="lp-title" tabIndex={-1}>What is your {q.transaction === 'Lease' ? 'monthly rental' : 'investment'} budget?</h2>
              <Chips opts={budgetOpts} val={q.budget} set={qset('budget')} />
              <div className="lp-cond">
                <p className="lp-cond-label">Approximate area needed?</p>
                <Chips opts={['Below 500 sq ft', '500 – 1,000 sq ft', '1,000 – 2,000 sq ft', '2,000 – 5,000 sq ft', '5,000+ sq ft']}
                  val={q.area} set={qset('area')} />
              </div>
              <div className="lp-nav">
                <button className="lp-back" type="button" onClick={back}>← Back</button>
                <button className="lp-btn lp-btn-sm" type="button" disabled={!q.budget} onClick={next}>Next →</button>
              </div>
            </div>
          )}

          {/* Q4 — Purpose + Timeline */}
          {step === 'q4' && (
            <div className="lp-step lp-step-enter">
              <p className="lp-qnum">Question 4 of 5</p>
              <h2 className="lp-title" tabIndex={-1}>What is your purpose?</h2>
              <Chips
                opts={['Own business use', 'Expanding existing business', 'Investment / Rental income', 'Company / Client representative', 'Just exploring']}
                val={q.purpose} set={qset('purpose')} />
              <div className="lp-cond">
                <p className="lp-cond-label">When are you planning to decide?</p>
                <Chips opts={['Within 15 days', 'Within 1 month', 'Within 3 months', 'Within 6 months', 'Just exploring']}
                  val={q.timeline} set={qset('timeline')} />
              </div>
              <div className="lp-nav">
                <button className="lp-back" type="button" onClick={back}>← Back</button>
                <button className="lp-btn lp-btn-sm" type="button" disabled={!q.purpose || !q.timeline} onClick={next}>Next →</button>
              </div>
            </div>
          )}

          {/* Q5 — Decision + Site visit + Source */}
          {step === 'q5' && (
            <div className="lp-step lp-step-enter">
              <p className="lp-qnum">Question 5 of 5</p>
              <h2 className="lp-title" tabIndex={-1}>A couple more quick questions</h2>
              <div className="lp-cond" style={{ marginTop: 0 }}>
                <p className="lp-cond-label">Are you the final decision-maker?</p>
                <Chips opts={['Yes, I decide alone', 'Joint decision', 'Researching for someone else']} val={q.decision} set={qset('decision')} />
              </div>
              <div className="lp-cond">
                <p className="lp-cond-label">Would you like a site visit?</p>
                <Chips opts={['Yes — this week', 'Yes — within 15 days', 'Later', 'Not right now']} val={q.siteVisit} set={qset('siteVisit')} />
              </div>
              <div className="lp-cond">
                <p className="lp-cond-label">How did you find us?</p>
                <Chips opts={['Google', 'Instagram / Facebook', 'Referral', 'Hoarding / Offline', 'Other']} val={q.source} set={qset('source')} />
              </div>
              <div className="lp-nav">
                <button className="lp-back" type="button" onClick={back}>← Back</button>
                <button className="lp-btn lp-btn-sm" type="button" disabled={!q.decision} onClick={next}>Enter Details →</button>
              </div>
            </div>
          )}

          {/* Contact details */}
          {step === 'contact' && (
            <div className="lp-step lp-step-enter">
              <p className="lp-tag-inline">Almost done</p>
              <h2 className="lp-title">Your contact details</h2>
              <p className="lp-sub">We'll verify your number before sending floor plans &amp; availability.</p>
              <div className="lp-form">
                <div className="lp-f">
                  <label htmlFor="lp-name">Full name *</label>
                  <input ref={nameRef} id="lp-name" type="text" required placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="lp-f">
                  <label htmlFor="lp-phone">Mobile number *</label>
                  <input id="lp-phone" type="tel" required placeholder="+91 98765 43210" value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
                <div className="lp-f">
                  <label htmlFor="lp-email">Email <span className="lp-optional">(optional)</span></label>
                  <input id="lp-email" type="email" placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                {err && <p className="lp-err" role="alert">{err}</p>}
                <button className="lp-btn" type="button" disabled={busy} onClick={sendOtp}>
                  {busy ? <><span className="lp-spinner" /> Sending…</> : 'Get OTP on WhatsApp / SMS →'}
                </button>
                <p className="lp-legal">By submitting you agree to be contacted by our sales team.</p>
              </div>
              <button className="lp-back lp-back-sm" type="button" onClick={back}>← Edit my answers</button>
            </div>
          )}

          {/* OTP */}
          {step === 'otp' && (
            <div className="lp-step lp-step-enter">
              <div className="lp-back-row">
                <button className="lp-back" type="button" onClick={() => { setStep('contact'); setErr('') }}>← Back</button>
              </div>
              <p className="lp-tag">Verify your number</p>
              <h2 className="lp-title lp-title-sm">Enter the 6-digit OTP</h2>
              <p className="lp-sub">Sent to <strong>{phone}</strong>
              </p>
              <OtpInput value={otp} onChange={v => { setOtp(v); setErr('') }} />
              {err && <p className="lp-err" role="alert">{err}</p>}
              <button className="lp-btn" type="button" disabled={busy || otp.length < 6} onClick={verify}>
                {busy ? <><span className="lp-spinner" /> Verifying…</> : 'Verify & Submit →'}
              </button>
              <p className="lp-resend">
                {resend > 0 ? <>Resend OTP in <strong>{resend}s</strong></>
                  : <button type="button" className="lp-resend-btn" onClick={doResend} disabled={busy}>Resend OTP</button>}
              </p>
            </div>
          )}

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
              <p className="lp-sub lp-done-sub">Your number is verified and your enquiry is with our team.</p>
              <ol className="lp-next">
                <li><span>1</span>A property consultant calls you on the number you verified.</li>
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
