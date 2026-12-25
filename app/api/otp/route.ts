import { randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { sb, supabaseReady } from '@/lib/server/supabase'
import { issuePhoneToken, openSession, sealSession, tenDigits } from '@/lib/server/token'

export const runtime = 'nodejs'

const MAX_SENDS = 3          // per phone, per window
const MAX_ATTEMPTS = 5       // wrong codes per session
const MAX_IP = 12            // sends + verifies per IP, per window
const WINDOW_MS = 10 * 60_000
const apiKey = () => process.env.TWOFACTOR_API_KEY || process.env.TWO_FACTOR_API_KEY
const tf = (path: string) => `https://2factor.in/API/V1/${apiKey()}/${path}`
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status })
type Session = { id: string; phone: string; session_id: string; attempts: number; created_at: string }

/* Best-effort limits kept in memory. When the otp_sessions table exists, the database limits apply on top. */
const hits = new Map<string, number[]>()
function count(key: string, add = true) {
  const now = Date.now()
  if (hits.size > 5000) hits.clear()
  const list = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS)
  if (add) list.push(now)
  hits.set(key, list)
  return list.length
}
const wrong = new Map<string, number>()
const isUuid = (s: string) => /^[0-9a-f-]{36}$/i.test(s)
const missingTable = (e: unknown) => /404|42P01|PGRST205|PGRST204|does not exist/.test(e instanceof Error ? e.message : '')

export async function POST(req: NextRequest) {
  try {
    let body: { phone?: unknown; otp?: unknown; sid?: unknown }
    try {
      body = await req.json()
    } catch {
      return fail('The OTP request could not be read.')
    }
    const { phone, otp, sid } = body
    const p = tenDigits(String(phone ?? ''))
    if (!/^[6-9]\d{9}$/.test(p)) return fail('Enter a valid 10-digit mobile number.')
    if (!apiKey()) return fail('OTP is not set up yet. Please try again later.', 503)
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local'
    if (count(`ip:${ip}`) > MAX_IP) return fail('Too many requests from this connection. Try again in 10 minutes.', 429)

    /* ── Verify ── */
    if (otp) {
      const token = String(sid ?? '')
      if (!token) return fail('Request a new OTP.')
      let twoFactorSession: string
      let onWrong: () => Promise<void> | void
      let onRight: () => Promise<void> | void
      if (isUuid(token)) {
        // Database-backed session
        if (!supabaseReady()) return fail('Request a new OTP.')
        const rows = await sb<Session[]>(`otp_sessions?id=eq.${token}&phone=eq.${p}&select=*`)
        const s = rows[0]
        if (!s || Date.now() - new Date(s.created_at).getTime() > WINDOW_MS) return fail('This OTP has expired. Request a new one.')
        if (s.attempts >= MAX_ATTEMPTS) return fail('Too many wrong attempts. Request a new OTP.', 429)
        await sb(`otp_sessions?id=eq.${token}`, { method: 'PATCH', body: { attempts: s.attempts + 1 } })
        twoFactorSession = s.session_id
        onWrong = () => {}
        onRight = async () => { await sb(`otp_sessions?id=eq.${token}`, { method: 'PATCH', body: { verified_at: new Date().toISOString() } }).catch(() => {}) }
      } else {
        // Sealed (stateless) session
        const s = openSession(token)
        if (!s || s.phone !== p || Date.now() - s.at > WINDOW_MS) return fail('This OTP has expired. Request a new one.')
        if ((wrong.get(s.id) ?? 0) >= MAX_ATTEMPTS) return fail('Too many wrong attempts. Request a new OTP.', 429)
        twoFactorSession = s.session
        onWrong = () => { if (wrong.size > 5000) wrong.clear(); wrong.set(s.id, (wrong.get(s.id) ?? 0) + 1) }
        onRight = () => { wrong.delete(s.id) }
      }
      let r: Response
      try {
        r = await fetch(tf(`SMS/VERIFY/${twoFactorSession}/${encodeURIComponent(String(otp).trim())}`), { signal: AbortSignal.timeout(8000) })
      } catch (e) {
        console.error('[otp] verify provider unreachable', e instanceof Error ? e.message : e)
        return fail('The OTP provider is temporarily unavailable. Please try again shortly.', 502)
      }
      const d = await r.json().catch(() => ({}))
      if (d.Status !== 'Success') { await onWrong(); return fail('Incorrect OTP. Check the code and try again.') }
      await onRight()
      return NextResponse.json({ verified: true, token: issuePhoneToken(p) })
    }

    /* ── Send ── */
    if (count(`phone:${p}`) > MAX_SENDS) return fail('Too many OTP requests for this number. Try again in 10 minutes.', 429)
    let useDb = supabaseReady()
    if (useDb) {
      try {
        const since = new Date(Date.now() - WINDOW_MS).toISOString()
        const recent = await sb<{ id: string }[]>(`otp_sessions?phone=eq.${p}&created_at=gte.${encodeURIComponent(since)}&select=id`)
        if (recent.length >= MAX_SENDS) return fail('Too many OTP requests for this number. Try again in 10 minutes.', 429)
      } catch (e) {
        if (!missingTable(e)) throw e
        useDb = false
      }
    }
    const tpl = process.env.TWOFACTOR_TEMPLATE
    let r: Response
    try {
      r = await fetch(tf(`SMS/${p}/AUTOGEN${tpl ? `/${encodeURIComponent(tpl)}` : ''}`), { signal: AbortSignal.timeout(10_000) })
    } catch (e) {
      console.error('[otp] send provider unreachable', e instanceof Error ? e.message : e)
      return fail('The OTP provider is temporarily unavailable. Please try again shortly.', 502)
    }
    const d = await r.json().catch(() => ({}))
    if (d.Status !== 'Success' || !d.Details) { console.error('[otp] 2factor', JSON.stringify(d).slice(0, 200)); return fail('We could not send the OTP. Check the number and try again.', 502) }
    if (useDb) {
      try {
        const row = await sb<Session[]>('otp_sessions', { method: 'POST', body: { phone: p, session_id: d.Details }, prefer: 'return=representation' })
        return NextResponse.json({ sent: true, sid: row[0].id })
      } catch (e) {
        if (!missingTable(e)) throw e
      }
    }
    return NextResponse.json({ sent: true, sid: sealSession({ id: randomUUID(), phone: p, session: String(d.Details), at: Date.now() }) })
  } catch (e) {
    console.error('[otp]', e instanceof Error ? e.message : e)
    return fail('Something went wrong. Please try again.', 500)
  }
}
