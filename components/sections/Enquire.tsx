'use client'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { interests } from '@/lib/content'
import type { EnquiryErrors } from '@/lib/enquiry'
import { useEnquiry } from '@/lib/useEnquiry'
import OtpStep from '@/components/OtpStep'
import PhoneField from '@/components/PhoneField'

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
  const flow = useEnquiry(() => dispatchEvent(new Event('enquiry-sent')))
  const { errors } = flow
  const [interest, setInterest] = useState('')

  useEffect(() => {
    const on = (e: Event) => setInterest((e as CustomEvent<string>).detail)
    addEventListener('enquire-about', on)
    return () => removeEventListener('enquire-about', on)
  }, [])
  useEffect(() => { if (flow.step === 'sent') done.current?.focus() }, [flow.step])
  // Errors the server found while the form was hidden or already checked.
  useEffect(() => { if (flow.step === 'form') focusFirst(errors) }, [errors, flow.step])

  const focusFirst = (errs: EnquiryErrors) => { const first = Object.keys(errs)[0]; if (first) document.getElementById(first)?.focus() }

  function submit(e: FormEvent) {
    e.preventDefault()
    const fd = new FormData(form.current!)
    flow.submit({ ...Object.fromEntries(fd), consent: fd.get('consent') === 'on' })
  }
  const a = (k: keyof EnquiryErrors) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `${k}-e` : undefined })

  return (
    <section className="enquire">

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

      {/* Right: form panel. Every enquiry link leads here, so that on phones the form opens and not the picture above it. */}
      <div id="enquire" className="enquire-panel">
        <p className="enquire-tag">Schedule a visit</p>

        {flow.step === 'otp' && <OtpStep flow={flow} />}
        {flow.step === 'sent' ? (
          <div className="sent">
            <h3 ref={done} tabIndex={-1}>Enquiry sent</h3>
            <p>Thank you. We have your details and will be in touch on the number you gave.</p>
          </div>
        ) : (
          <form ref={form} onSubmit={submit} noValidate style={flow.step === 'otp' ? { display: 'none' } : undefined}
            onInput={() => dispatchEvent(new Event('enquiry-started'))}>
            <Field id="name" label="Name" error={errors.name}>
              <input id="name" name="name" autoComplete="name" maxLength={100} required {...a('name')} />
            </Field>
            <Field id="phone" label="Mobile number" error={errors.phone}>
              <PhoneField id="phone" name="phone" invalid={!!errors.phone} describedBy={errors.phone ? 'phone-e' : undefined} />
            </Field>
            <Field id="email" label="Email" error={errors.email}>
              <input id="email" name="email" type="email" autoComplete="email" maxLength={160} required {...a('email')} />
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
              <label htmlFor="consent">You can contact me about The Opportunity Pier using these details. <a href="/privacy" target="_blank" rel="noopener">Privacy notice</a></label>
              {errors.consent && <p id="consent-e" className="err">{errors.consent}</p>}
            </div>
            <button type="submit" className="btn solid enquire-submit" disabled={flow.busy}>
              {flow.busy ? 'Please wait…' : 'Verify & send enquiry'}
            </button>
            <p className="err" role="alert">{flow.step === 'form' ? flow.error : ''}</p>
          </form>
        )}
      </div>
    </section>
  )
}
