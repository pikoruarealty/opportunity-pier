import { createHmac, timingSafeEqual } from 'node:crypto'

const secret = () => process.env.OTP_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'dev-only-secret'
const sign = (s: string) => createHmac('sha256', secret()).update(s).digest('base64url')

/** Proof that a phone number passed OTP verification, valid for 30 minutes. */
export function issuePhoneToken(phone10: string) {
  const body = `${phone10}.${Date.now() + 30 * 60_000}`
  return `${body}.${sign(body)}`
}

export function phoneTokenValid(token: unknown, phone10: string) {
  if (typeof token !== 'string') return false
  const [p, exp, sig] = token.split('.')
  if (!p || !exp || !sig || p !== phone10 || Number(exp) < Date.now()) return false
  const want = Buffer.from(sign(`${p}.${exp}`)), got = Buffer.from(sig)
  return want.length === got.length && timingSafeEqual(want, got)
}

export const tenDigits = (phone: string) => phone.replace(/\D/g, '').slice(-10)
