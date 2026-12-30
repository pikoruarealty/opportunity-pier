import { randomInt, randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { sb, supabaseReady } from '@/lib/server/supabase'
import { mailCode, mailConfigured } from '@/lib/server/brevo'
import { issueToken, openSession, otpConfigured, otpKey, sealSession } from '@/lib/server/token'
import { domainTakesMail, NO_MAIL } from '@/lib/server/email'
import { emailError, otpSubject, parsePhone, phoneError } from '@/lib/enquiry'

export const runtime = 'nodejs'
export const maxDuration = 30

const MAX_SENDS = 3          // per phone, per window
const MAX_ATTEMPTS = 5       // wrong codes per session
const MAX_IP_SENDS = 10      // per IP, per window: offices and mobile networks share one
const MAX_IP_CHECKS = 40
const WINDOW_MS = 10 * 60_000
const tf = (path: string) => `https://2factor.in/API/V1/${otpKey()}/${path}`
/** Asks 2Factor, once more if it does not answer or answers with its own fault. `twice` tells that a second try was needed. */
async function ask(path: string): Promise<{ r: Response; twice: boolean }> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const r = await fetch(tf(path), { signal: AbortSignal.timeout(9000), cache: 'no-store' })
      if (r.status < 500 || attempt === 2) return { r, twice: attempt > 1 }
      console.error('[otp] 2factor answered', r.status, 'on attempt', attempt)
    } catch (e) {
      const cause = e instanceof Error ? (e.cause as { code?: string } | undefined)?.code ?? e.name : ''
      console.error('[otp] 2factor unreachable on attempt', attempt, cause)
      if (attempt === 2) throw e
    }
    await new Promise((resolve) => setTimeout(resolve, 400))
  }
}
const UNAVAILABLE = 'The SMS service is not answering right now. Please try again in a minute.'
const fail = (error: string, status = 400, code?: string) => NextResponse.json({ error, code }, { status })
const EXPIRED = 'This OTP has expired. Request a new one.'
const TOO_MANY = 'Too many wrong attempts. Request a new OTP.'
type Session = { id: string; phone: string; session_id: string; attempts: number; created_at: string }

/* Best-effort limits kept in memory. When the otp_sessions table exists, the database limits apply on top. */
const hits = new Map<string, number[]>()
/** True when the limit is reached. Refused tries are not counted, so retrying does not extend the wait. */
function over(key: string, max: number) {
  const now = Date.now()
  if (hits.size > 5000) hits.clear()
  const list = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS)
  if (list.length >= max) return true
  list.push(now)
  hits.set(key, list)
  return false
}
const wrong = new Map<string, number>()
const isUuid = (s: string) => /^[0-9a-f-]{36}$/i.test(s)
/* The database only strengthens the limits: if it is missing or down, OTP carries on with a sealed session. */
const dbDown = (e: unknown) => { const m = e instanceof Error ? e.message : String(e); if (!/42P01|PGRST205/.test(m)) console.error('[otp] database', m) }

export async function POST(req: NextRequest) {
  try {
    let body: { phone?: unknown; email?: unknown; otp?: unknown; sid?: unknown }
    try {
      body = await req.json()
    } catch {
      return fail('The OTP request could not be read.')
    }
    if (!body || typeof body !== 'object') return fail('The OTP request could not be read.')
    const { otp, sid } = body
    const phone = String(body.phone ?? '')
    const badPhone = phoneError(phone)
    if (badPhone) return NextResponse.json({ errors: { phone: badPhone } }, { status: 422 })
    const parsed = parsePhone(phone)!
    const email = String(body.email ?? '').trim().toLowerCase()
    const subject = otpSubject(parsed, email)
    const p = parsed.number
    if (!(parsed.india ? otpConfigured() : mailConfigured())) return fail('OTP is not set up yet. Please try again later.', 503, 'otp-off')
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local'
    const busyIp = () => fail('Too many requests from this connection. Try again in 10 minutes.', 429)

    /* ── Verify ── */
    if (otp !== undefined) {
      const code = String(otp).trim()
      if (!/^\d{6}$/.test(code)) return fail('Enter all 6 digits.')
      if (over(`check:${ip}`, MAX_IP_CHECKS)) return busyIp()
      const token = String(sid ?? '')
      if (!token) return fail(EXPIRED, 400, 'expired')
      if (!parsed.india) {
        // Overseas number: the code went to the email and is sealed inside the session.
        const s = openSession(token)
        if (!s || s.phone !== subject || Date.now() - s.at > WINDOW_MS) return fail(EXPIRED, 400, 'expired')
        const tries = wrong.get(s.id) ?? 0
        if (tries >= MAX_ATTEMPTS) return fail(TOO_MANY, 429, 'expired')
        if (s.session !== `mail:${code}`) {
          if (wrong.size > 5000) wrong.clear()
          wrong.set(s.id, tries + 1)
          return fail('Incorrect OTP. Check the code and try again.', 400, 'wrong')
        }
        return NextResponse.json({ verified: true, token: issueToken(subject) })
      }
      let twoFactorSession: string
      let onWrong: () => Promise<void> | void
      let onRight: () => Promise<void> | void
      if (isUuid(token)) {
        // Database-backed session
        if (!supabaseReady()) return fail(EXPIRED, 400, 'expired')
        const rows = await sb<Session[]>(`otp_sessions?id=eq.${token}&phone=eq.${p}&select=*`)
        const s = rows[0]
        if (!s || Date.now() - new Date(s.created_at).getTime() > WINDOW_MS) return fail(EXPIRED, 400, 'expired')
        if (s.attempts >= MAX_ATTEMPTS) return fail(TOO_MANY, 429, 'expired')
        // Matching the old count makes parallel guesses compete for one attempt.
        const claimed = await sb<Session[]>(`otp_sessions?id=eq.${token}&attempts=eq.${s.attempts}`, { method: 'PATCH', body: { attempts: s.attempts + 1 }, prefer: 'return=representation' })
        if (!claimed?.length) return fail('Please try again.', 409)
        twoFactorSession = s.session_id
        onWrong = () => {}
        onRight = async () => { await sb(`otp_sessions?id=eq.${token}`, { method: 'PATCH', body: { verified_at: new Date().toISOString() } }).catch(() => {}) }
      } else {
        // Sealed (stateless) session
        const s = openSession(token)
        if (!s || s.phone !== p || Date.now() - s.at > WINDOW_MS) return fail(EXPIRED, 400, 'expired')
        if ((wrong.get(s.id) ?? 0) >= MAX_ATTEMPTS) return fail(TOO_MANY, 429, 'expired')
        twoFactorSession = s.session
        onWrong = () => { if (wrong.size > 5000) wrong.clear(); wrong.set(s.id, (wrong.get(s.id) ?? 0) + 1) }
        onRight = () => { wrong.delete(s.id) }
      }
      let r: Response
      try {
        r = (await ask(`SMS/VERIFY/${twoFactorSession}/${code}`)).r
      } catch (e) {
        console.error('[otp] verify provider unreachable', e instanceof Error ? e.message : e)
        return fail(UNAVAILABLE, 502)
      }
      const d = await r.json().catch(() => ({}))
      const detail = String(d.Details ?? '')
      // Checked before Status: an expired code must never count as verified, whatever Status says.
      if (/expired/i.test(detail)) return fail(EXPIRED, 400, 'expired')
      if (!r.ok && r.status >= 500 || /api key|balance|suspend|blocked/i.test(detail)) {
        console.error('[otp] 2factor verify', r.status, detail.slice(0, 200))
        return fail(UNAVAILABLE, 502)
      }
      if (d.Status !== 'Success' || /mismatch|invalid/i.test(detail)) { await onWrong(); return fail('Incorrect OTP. Check the code and try again.', 400, 'wrong') }
      await onRight()
      return NextResponse.json({ verified: true, token: issueToken(subject) })
    }

    /* ── Send ── */
    const badEmail = emailError(email) || ((await domainTakesMail(email)) ? '' : NO_MAIL)
    if (badEmail) return NextResponse.json({ errors: { email: badEmail } }, { status: 422 })
    if (over(`send:${ip}`, MAX_IP_SENDS)) return busyIp()
    if (!parsed.india) {
      if (over(`mail:${email}`, MAX_SENDS)) return fail('Too many OTP requests for this email. Try again in 10 minutes.', 429)
      const code = String(randomInt(1_000_000)).padStart(6, '0')
      try { await mailCode(email, code) } catch (e) {
        console.error('[otp] email', e instanceof Error ? e.message : e)
        return fail('We could not email the OTP. Please try again shortly.', 502)
      }
      return NextResponse.json({ sent: true, sid: sealSession({ id: randomUUID(), phone: subject, session: `mail:${code}`, at: Date.now() }) })
    }
    if (over(`phone:${p}`, MAX_SENDS)) return fail('Too many OTP requests for this number. Try again in 10 minutes.', 429)
    let useDb = supabaseReady()
    if (useDb) {
      try {
        const since = new Date(Date.now() - WINDOW_MS).toISOString()
        const recent = await sb<{ id: string }[]>(`otp_sessions?phone=eq.${p}&created_at=gte.${encodeURIComponent(since)}&select=id`)
        if (recent.length >= MAX_SENDS) return fail('Too many OTP requests for this number. Try again in 10 minutes.', 429)
      } catch (e) {
        dbDown(e)
        useDb = false
      }
    }
    const tpl = process.env.TWOFACTOR_TEMPLATE
    let r: Response, twice: boolean
    try {
      ({ r, twice } = await ask(`SMS/${p}/AUTOGEN${tpl ? `/${encodeURIComponent(tpl)}` : ''}`))
    } catch (e) {
      console.error('[otp] send provider unreachable', e instanceof Error ? e.message : e)
      return fail(UNAVAILABLE, 502)
    }
    const d = await r.json().catch(() => ({}))
    if (r.status >= 500) { console.error('[otp] 2factor send', r.status); return fail(UNAVAILABLE, 502) }
    if (d.Status !== 'Success' || !d.Details) { console.error('[otp] 2factor', JSON.stringify(d).slice(0, 200)); return fail('We could not send the OTP. Check the number and try again.', 502) }
    if (useDb) {
      try {
        const row = await sb<Session[]>('otp_sessions', { method: 'POST', body: { phone: p, session_id: d.Details }, prefer: 'return=representation' })
        return NextResponse.json({ sent: true, twice, sid: row[0].id })
      } catch (e) {
        dbDown(e)
      }
    }
    return NextResponse.json({ sent: true, twice, sid: sealSession({ id: randomUUID(), phone: p, session: String(d.Details), at: Date.now() }) })
  } catch (e) {
    console.error('[otp]', e instanceof Error ? e.message : e)
    return fail('Something went wrong. Please try again.', 500)
  }
}
