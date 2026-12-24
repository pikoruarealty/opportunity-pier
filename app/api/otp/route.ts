import { NextRequest, NextResponse } from 'next/server'
import { sb, supabaseReady } from '@/lib/server/supabase'
import { issuePhoneToken, tenDigits } from '@/lib/server/token'

export const runtime = 'nodejs'

const MAX_SENDS = 3          // per phone, per window
const MAX_ATTEMPTS = 5       // wrong codes per session
const WINDOW_MS = 10 * 60_000
const apiKey = () => process.env.TWOFACTOR_API_KEY || process.env.TWO_FACTOR_API_KEY
const tf = (path: string) => `https://2factor.in/API/V1/${apiKey()}/${path}`
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status })
type Session = { id: string; phone: string; session_id: string; attempts: number; created_at: string }

export async function POST(req: NextRequest) {
  try {
    const { phone, otp, sid } = await req.json()
    const p = tenDigits(String(phone ?? ''))
    if (!/^[6-9]\d{9}$/.test(p)) return fail('Enter a valid 10-digit mobile number.')
    if (!apiKey() || !supabaseReady()) return fail('OTP is not set up yet. Please try again later.', 503)

    /* ── Verify ── */
    if (otp) {
      if (!sid || !/^[0-9a-f-]{36}$/i.test(String(sid))) return fail('Request a new OTP.')
      const rows = await sb<Session[]>(`otp_sessions?id=eq.${sid}&phone=eq.${p}&select=*`)
      const s = rows[0]
      if (!s || Date.now() - new Date(s.created_at).getTime() > WINDOW_MS) return fail('This OTP has expired. Request a new one.')
      if (s.attempts >= MAX_ATTEMPTS) return fail('Too many wrong attempts. Request a new OTP.', 429)
      await sb(`otp_sessions?id=eq.${sid}`, { method: 'PATCH', body: { attempts: s.attempts + 1 } })
      const r = await fetch(tf(`SMS/VERIFY/${s.session_id}/${encodeURIComponent(String(otp).trim())}`), { signal: AbortSignal.timeout(8000) })
      const d = await r.json().catch(() => ({}))
      if (d.Status !== 'Success') return fail('Incorrect OTP. Check the code and try again.')
      await sb(`otp_sessions?id=eq.${sid}`, { method: 'PATCH', body: { verified_at: new Date().toISOString() } })
      return NextResponse.json({ verified: true, token: issuePhoneToken(p) })
    }

    /* ── Send ── */
    const since = new Date(Date.now() - WINDOW_MS).toISOString()
    const recent = await sb<{ id: string }[]>(`otp_sessions?phone=eq.${p}&created_at=gte.${encodeURIComponent(since)}&select=id`)
    if (recent.length >= MAX_SENDS) return fail('Too many OTP requests for this number. Try again in 10 minutes.', 429)
    const tpl = process.env.TWOFACTOR_TEMPLATE
    const r = await fetch(tf(`SMS/${p}/AUTOGEN${tpl ? `/${encodeURIComponent(tpl)}` : ''}`), { signal: AbortSignal.timeout(10_000) })
    const d = await r.json().catch(() => ({}))
    if (d.Status !== 'Success' || !d.Details) { console.error('[otp] 2factor', JSON.stringify(d).slice(0, 200)); return fail('We could not send the OTP. Check the number and try again.', 502) }
    const row = await sb<Session[]>('otp_sessions', { method: 'POST', body: { phone: p, session_id: d.Details }, prefer: 'return=representation' })
    return NextResponse.json({ sent: true, sid: row[0].id })
  } catch (e) {
    console.error('[otp]', e instanceof Error ? e.message : e)
    return fail('Something went wrong. Please try again.', 500)
  }
}
