'use client'
import { useEffect, useRef, useState } from 'react'
import { otpSubject, parsePhone, validateEnquiry, type EnquiryErrors } from './enquiry'

type Body = Record<string, unknown>
type Reply = { error?: string; errors?: EnquiryErrors; code?: string; sid?: string; token?: string; twice?: boolean }

async function post(url: string, body: Body): Promise<{ ok: boolean; d: Reply }> {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  return { ok: r.ok, d: await r.json().catch(() => ({})) }
}
/** Sent on `window` once an enquiry is saved, whichever form it came from. components/Analytics.tsx counts it. */
export const LEAD_SAVED = 'lead-saved'
const OFFLINE = 'We could not connect. Check your connection and try again.'

/** Details, then OTP, then save. Shared by every enquiry form so none of them can skip a check. */
export function useEnquiry(onSent?: () => void) {
  const [step, setStep] = useState<'form' | 'otp' | 'sent'>('form')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<EnquiryErrors>({})
  const [wait, setWait] = useState(0)
  const [code, setCodeValue] = useState('')
  const [target, setTarget] = useState({ to: '', byEmail: false })
  /** The SMS provider was slow and got asked again, so two codes may arrive. */
  const [twice, setTwice] = useState(false)
  const body = useRef<Body>({})
  const working = useRef(false)
  const otp = useRef<{ subject: string; phone: string; email: string; sid: string; at: number } | null>(null)
  // An OTP works once, so its proof (valid 30 min on the server) is kept for retries.
  const proof = useRef<{ subject: string; token: string; at: number } | null>(null)

  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  async function run(job: () => Promise<void>) {
    if (working.current) return
    working.current = true; setBusy(true); setError('')
    try { await job() } catch { setError(OFFLINE) } finally { working.current = false; setBusy(false) }
  }

  function toForm(d: Reply, fallback: string) {
    setErrors(d.errors ?? {}); setError(d.errors ? '' : d.error ?? fallback); setStep('form')
  }

  async function save(token?: string) {
    const { ok, d } = await post('/api/enquiry', { ...body.current, verifyToken: token })
    if (ok) {
      try { localStorage.setItem('lp-done', String(Date.now())) } catch { /* private mode */ }
      // A filled trap field means a bot: the server says ok but saves nothing.
      if (!body.current.company_website) dispatchEvent(new Event(LEAD_SAVED))
      setStep('sent'); onSent?.()
      return
    }
    if (d.code === 'verify') { proof.current = null; otp.current = null; return toForm(d, '') }
    if (d.errors) return toForm(d, '')
    setError(d.error ?? 'We could not save your details. Please try again.')
  }

  async function send() {
    const parsed = parsePhone(String(body.current.phone))!, phone = parsed.full, email = String(body.current.email)
    const { ok, d } = await post('/api/otp', { phone, email })
    if (d.code === 'otp-off') return save()
    if (!ok || !d.sid) { if (d.errors) return toForm(d, ''); setError(d.error ?? 'We could not send the OTP. Please try again.'); return }
    otp.current = { subject: otpSubject(parsed, email), phone, email, sid: d.sid, at: Date.now() }
    setTwice(!!d.twice); setCodeValue(''); setWait(30); setStep('otp')
  }

  return {
    step, busy, error, errors, wait, code, twice, ...target,
    setCode(v: string) { setCodeValue(v); setError('') },
    back() { setError(''); setStep('form') },
    /** Returns the validation errors, so the form can focus the first one. */
    submit(b: Body): EnquiryErrors {
      const { errors } = validateEnquiry(b)
      setErrors(errors); setError('')
      if (Object.keys(errors).length) return errors
      body.current = b
      const p = parsePhone(String(b.phone))!, subject = otpSubject(p, String(b.email))
      setTarget({ to: p.india ? `+91 ${p.number.slice(0, 5)} ${p.number.slice(5)}` : String(b.email).trim(), byEmail: !p.india })
      void run(async () => {
        if (b.company_website) return save()
        const v = proof.current, o = otp.current
        if (v?.subject === subject && Date.now() - v.at < 25 * 60_000) return save(v.token)
        // Going back to fix a typo must not use up another code: the last code still works.
        if (o?.subject === subject && Date.now() - o.at < 2 * 60_000) return setStep('otp')
        await send()
      })
      return errors
    },
    resend() { if (wait <= 0) void run(send) },
    confirm() {
      if (code.length !== 6) return setError('Enter all 6 digits.')
      void run(async () => {
        const o = otp.current
        const v = proof.current
        if (v && v.subject === o?.subject && Date.now() - v.at < 25 * 60_000) return save(v.token)
        if (!o) return setError('Request a new OTP.')
        const { ok, d } = await post('/api/otp', { phone: o.phone, email: o.email, otp: code, sid: o.sid })
        if (!ok || !d.token) {
          if (d.code === 'expired') { otp.current = null; setWait(0) }
          if (d.code === 'expired' || d.code === 'wrong') setCodeValue('')
          return setError(d.error ?? 'We could not check the OTP. Please try again.')
        }
        proof.current = { subject: o.subject, token: d.token, at: Date.now() }
        await save(d.token)
      })
    },
  }
}
export type EnquiryFlow = ReturnType<typeof useEnquiry>
