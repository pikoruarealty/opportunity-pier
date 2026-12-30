'use client'
import { useEffect, useId, useRef } from 'react'
import type { EnquiryFlow } from '@/lib/useEnquiry'

/** One real input over six drawn boxes, so phone autofill, paste and corrections all work. */
export default function OtpStep({ flow }: { flow: EnquiryFlow }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const { code, busy, error, wait } = flow
  useEffect(() => { input.current?.focus() }, [])
  const caretToEnd = () => { const n = input.current?.value.length ?? 0; input.current?.setSelectionRange(n, n) }

  return (
    <form className="otp-step" noValidate onSubmit={(e) => { e.preventDefault(); flow.confirm() }}>
      <div className="lp-back-row"><button className="lp-back" type="button" disabled={busy} onClick={flow.back}>← Change details</button></div>
      <p className="lp-tag">{flow.byEmail ? 'Verify your email' : 'Verify your number'}</p>
      <h3 className="lp-title lp-title-sm"><label htmlFor={id}>Enter the 6-digit OTP</label></h3>
      <p className="lp-sub">Sent to <strong>{flow.to}</strong>.{' '}
        {flow.twice ? 'If two codes arrive, use the newest.' : flow.byEmail ? 'Check your spam folder if you do not see it.' : 'Number outside India? Go back and choose your country.'}</p>
      <div className="lp-otp-row">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} aria-hidden="true" className={`lp-otp-box${i === Math.min(code.length, 5) ? ' on' : ''}`}>{code[i] ?? ''}</span>
        ))}
        <input ref={input} id={id} className="otp-input" type="text" inputMode="numeric" autoComplete="one-time-code" value={code}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined}
          onFocus={caretToEnd} onClick={caretToEnd}
          onChange={(e) => flow.setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          onPaste={(e) => {
            e.preventDefault()
            const t = e.clipboardData.getData('text')
            flow.setCode((/\b\d{6}\b/.exec(t)?.[0] ?? t.replace(/\D/g, '')).slice(0, 6))
          }} />
      </div>
      {error && <p className="lp-err" id={`${id}-e`} role="alert">{error}</p>}
      <button className="lp-btn" type="submit" disabled={busy || code.length < 6}>
        {busy ? <><span className="lp-spinner" /> Please wait…</> : 'Verify & Submit →'}
      </button>
      <p className="lp-resend">
        {wait > 0 ? <>Resend OTP in <strong>{wait}s</strong></>
          : <button type="button" className="lp-resend-btn" onClick={flow.resend} disabled={busy}>Resend OTP</button>}
      </p>
    </form>
  )
}
