import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const otpKey = () => process.env.TWOFACTOR_API_KEY || process.env.TWO_FACTOR_API_KEY
export const otpConfigured = () => Boolean(otpKey())
// OTP needs its API key, so whenever tokens matter there is a private value to sign with.
const secret = () => process.env.OTP_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || otpKey() || 'dev-only-secret'
const sign = (s: string) => createHmac('sha256', secret()).update(s).digest('base64url')

/** Proof that a subject (see otpSubject) passed OTP verification, valid for 30 minutes. */
export function issueToken(subject: string) {
  const body = `${Buffer.from(subject).toString('base64url')}.${Date.now() + 30 * 60_000}`
  return `${body}.${sign(body)}`
}

export function tokenValid(token: unknown, subject: string) {
  if (typeof token !== 'string') return false
  const [p, exp, sig] = token.split('.')
  if (!p || !exp || !sig || p !== Buffer.from(subject).toString('base64url') || Number(exp) < Date.now()) return false
  const want = Buffer.from(sign(`${p}.${exp}`)), got = Buffer.from(sig)
  return want.length === got.length && timingSafeEqual(want, got)
}

/**
 * Stateless OTP session: the 2Factor session id is sealed (AES-256-GCM) so the browser
 * can hold it without being able to read it or call 2Factor's verify endpoint directly.
 */
const key = () => createHash('sha256').update(`otp-seal:${secret()}`).digest()

export type SealedSession = { id: string; phone: string; session: string; at: number }

export function sealSession(s: SealedSession) {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key(), iv)
  const enc = Buffer.concat([c.update(JSON.stringify(s), 'utf8'), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64url')
}

export function openSession(token: string): SealedSession | null {
  try {
    const b = Buffer.from(token, 'base64url')
    if (b.length < 29) return null
    const d = createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12))
    d.setAuthTag(b.subarray(12, 28))
    const s = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'))
    return s && typeof s.id === 'string' && typeof s.phone === 'string' && typeof s.session === 'string' && typeof s.at === 'number' ? s : null
  } catch { return null }
}
