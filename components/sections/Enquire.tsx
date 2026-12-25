'use client'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { interests } from '@/lib/content'
import { validateEnquiry, type EnquiryErrors } from '@/lib/enquiry'

function Field({ id, label, error, optional, children }: { id: string; label: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <span> (optional)</span>}</label>
      {children}
      {error && <p id={`${id}-e`} className="err">{error}</p>}
    </div>
  )
}

export default function Enquire() {
  const form = useRef<HTMLFormElement>(null)
  const done = useRef<HTMLHeadingElement>(null)
  const [errors, setErrors] = useState<EnquiryErrors>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [problem, setProblem] = useState('')
  const [interest, setInterest] = useState('')

  useEffect(() => {
    const on = (e: Event) => setInterest((e as CustomEvent<string>).detail)
    addEventListener('enquire-about', on)
    return () => removeEventListener('enquire-about', on)
  }, [])
  useEffect(() => { if (state === 'sent') done.current?.focus() }, [state])

  const focusFirst = (errs: EnquiryErrors) => (form.current?.elements.namedItem(Object.keys(errs)[0]) as HTMLElement | null)?.focus()

  async function submit(e: FormEvent) {
    e.preventDefault()
    const fd = new FormData(form.current!)
    const body = { ...Object.fromEntries(fd), consent: fd.get('consent') === 'on' }
    const { errors } = validateEnquiry(body)
    setErrors(errors); setProblem('')
    if (Object.keys(errors).length) return focusFirst(errors)
    setState('sending')
    try {
      const res = await fetch('/api/enquiry', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      const out = await res.json()
      if (res.ok) { try { localStorage.setItem('lp-done', String(Date.now())) } catch { /* private mode */ } dispatchEvent(new Event('enquiry-sent')); return setState('sent') }
      if (out.errors) { setErrors(out.errors); focusFirst(out.errors) }
      setProblem(out.error ?? '')
    } catch {
      setProblem('Your enquiry was not sent. Check your connection and try again.')
    }
    setState('idle')
  }
  const a = (k: keyof EnquiryErrors) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `${k}-e` : undefined })

  return (
    <section id="enquire" className="enquire">

      {/* Left: building image with heading floated at bottom */}
      <div className="enquire-visual" aria-hidden="true">
        <img
          src="/img/night-l.webp"
          srcSet="/img/night-s.webp 800w, /img/night-l.webp 1672w"
          sizes="60vw"
          width={1672} height={941}
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div className="enquire-pitch">
          <p className="enquire-eyebrow">The Opportunity Pier · Sabarmati Riverfront</p>
          <h2>Come and see<br />where you<br />would work.</h2>
          <p>Tell us which space you have in mind. We will come back with availability, floor plans and a time to visit the site.</p>
        </div>
      </div>

      {/* Right: form panel */}
      <div className="enquire-panel">
        <p className="enquire-tag">Arrange a visit</p>

        {state === 'sent' ? (
          <div className="sent">
            <h3 ref={done} tabIndex={-1}>Enquiry sent</h3>
            <p>Thank you. We have your details and will be in touch on the number you gave.</p>
          </div>
        ) : (
          <form ref={form} onSubmit={submit} noValidate>
            <Field id="name" label="Name" error={errors.name}>
              <input id="name" name="name" autoComplete="name" maxLength={100} required {...a('name')} />
            </Field>
            <Field id="phone" label="Phone" error={errors.phone}>
              <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={24} required {...a('phone')} />
            </Field>
            <Field id="email" label="Email" optional error={errors.email}>
              <input id="email" name="email" type="email" autoComplete="email" maxLength={160} {...a('email')} />
            </Field>
            <Field id="interest" label="Space of interest" error={errors.interest}>
              <select id="interest" name="interest" required value={interest} onChange={(e) => setInterest(e.target.value)} {...a('interest')}>
                <option value="" disabled>Choose a space</option>
                {interests.map((i) => <option key={i}>{i}</option>)}
              </select>
            </Field>
            <Field id="size" label="Size you need" optional>
              <input id="size" name="size" maxLength={60} />
            </Field>
            <Field id="message" label="Message" optional>
              <textarea id="message" name="message" rows={3} maxLength={2000} />
            </Field>
            <div className="trap" aria-hidden="true">
              <label>Company website<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <div className="consent">
              <input id="consent" name="consent" type="checkbox" required {...a('consent')} />
              <label htmlFor="consent">You can contact me about The Opportunity Pier using these details.</label>
              {errors.consent && <p id="consent-e" className="err">{errors.consent}</p>}
            </div>
            <button type="submit" className="btn solid enquire-submit" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending…' : 'Send enquiry'}
            </button>
            <p className="err" role="alert">{problem}</p>
          </form>
        )}
      </div>
    </section>
  )
}
