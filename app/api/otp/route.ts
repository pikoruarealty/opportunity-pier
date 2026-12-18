import { NextRequest, NextResponse } from 'next/server'

/* In-memory store: phone → { otp, expires } — resets on server restart */
const store = new Map<string, { otp: string; expires: number }>()

function clean(phone: string) {
  return phone.replace(/\D/g, '').slice(-10)
}

export async function POST(req: NextRequest) {
  try {
    const { phone, otp: submitted } = await req.json()

    if (!phone) return NextResponse.json({ error: 'Phone required' }, { status: 400 })

    const key = clean(phone)

    /* ── VERIFY mode: otp supplied ── */
    if (submitted) {
      const record = store.get(key)
      if (!record) return NextResponse.json({ error: 'OTP expired — request a new one.' }, { status: 400 })
      if (Date.now() > record.expires) {
        store.delete(key)
        return NextResponse.json({ error: 'OTP expired — request a new one.' }, { status: 400 })
      }
      if (record.otp !== String(submitted).trim()) {
        return NextResponse.json({ error: 'Incorrect OTP. Please try again.' }, { status: 400 })
      }
      store.delete(key)
      return NextResponse.json({ verified: true })
    }

    /* ── SEND mode: generate OTP ── */
    const otp = String(Math.floor(100000 + Math.random() * 900000))
    store.set(key, { otp, expires: Date.now() + 10 * 60 * 1000 }) /* 10 min TTL */

    /* Log for dev — replace with SMS provider (MSG91, Twilio, etc.) in production */
    console.log(`[OTP] +91 ${key} → ${otp}`)

    return NextResponse.json({ sent: true, dev_otp: otp }) /* remove dev_otp in production */
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
