import { interests } from './content'

export type Enquiry = {
  name: string; phone: string; email: string; interest: string; size: string
  message: string; consent: true
  leadScore?: number; leadCategory?: string
  /** Set by the forms that ask for them, for their own columns in the shared leads table. */
  budget?: string; transaction?: string; company?: string; form?: 'popup'
}
export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>

export type Phone = { code: string; number: string; full: string; india: boolean }

/* Digits after the country code, for the countries most overseas buyers call from. Others: 6 to 12. */
const LENGTHS: Record<string, [number, number]> = {
  '1': [10, 10], '44': [10, 10], '61': [9, 9], '64': [8, 10], '65': [8, 8], '852': [8, 8], '27': [9, 9], '60': [9, 10], '49': [10, 11], '33': [9, 9],
  '971': [9, 9], '966': [9, 9], '974': [8, 8], '965': [8, 8], '968': [8, 8], '973': [8, 8], '254': [9, 9], '255': [9, 9], '256': [9, 9],
}
const TWO_DIGIT = /^(2[07]|3[0-469]|4[013-9]|5[1-8]|6[0-6]|8[1246]|9[0-58])/

/** Indian mobiles with or without +91. Every other country needs its code, written +44 or 0044. */
export function parsePhone(input: string): Phone | null {
  const text = input.trim()
  if (!/^\+?[\d\s().-]+$/.test(text)) return null
  const digits = text.replace(/\D/g, '')
  const india = /^(?:0|(?:00)?91)?([6-9]\d{9})$/.exec(digits)
  if (india && (!text.startsWith('+') || digits.startsWith('91'))) return { code: '+91', number: india[1], full: `+91${india[1]}`, india: true }
  const intl = text.startsWith('+') ? digits : digits.startsWith('00') ? digits.slice(2) : ''
  if (!intl || intl.startsWith('0') || intl.startsWith('91')) return null
  const code = /^[17]/.test(intl) ? intl[0] : TWO_DIGIT.test(intl) ? intl.slice(0, 2) : intl.slice(0, 3)
  let number = intl.slice(code.length)
  // "+44 (0)7911 ...": the 0 is only dialled inside the country.
  if (LENGTHS[code]) number = number.replace(/^0/, '')
  const [min, max] = LENGTHS[code] ?? [6, 12]
  if (number.length < min || number.length > max || (code === '1' && !/^[2-9]\d{2}[2-9]/.test(number))) return null
  return { code: `+${code}`, number, full: `+${code}${number}`, india: false }
}

/** What an OTP proves: the mobile itself in India, or the email used with an overseas number (SMS OTP covers India only). */
export const otpSubject = (p: Phone, email: string) => (p.india ? p.number : `${p.full}|${email.trim().toLowerCase()}`)

/** 12345678, 98765432, 78901234: each digit one above (or below) the last. */
function isRun(digits: string) {
  const steps = [...digits].slice(1).map((d, i) => (Number(d) - Number(digits[i]) + 10) % 10)
  return steps.every((s) => s === 1) || steps.every((s) => s === 9)
}

export function phoneError(input: string) {
  const phone = parsePhone(input)
  if (!phone) return 'Enter a valid mobile number. Outside India, choose your country first.'
  const p = phone.number
  // Only obvious placeholders: real "VIP" numbers repeat digits too, and the OTP is the actual proof.
  if (/(\d)\1{7}/.test(p) || /^(\d)\1+$/.test(p) || isRun(p)) return 'This does not look like a real number. Enter the mobile number you use.'
  return ''
}

const FAKE_LOCAL = new Set(('abc abcd abcde abcdef abcxyz xyz xxx asd asdf asdfg asdfgh qwe qwer qwerty qwertyuiop zxcv zxcvbn test tester testing testuser demo dummy fake ' +
  'fakeemail sample example temp none null na nil no noemail nomail email mail myemail user username name yourname someone anyone nobody anonymous').split(' '))
const FAKE_DOMAIN = new Set(('example.com example.org example.net example.in test.com test.in domain.com yourcompany.com company.com yourdomain.com fake.com ' +
  'mailinator.com guerrillamail.com guerrillamail.net sharklasers.com grr.la 10minutemail.com 10minutemail.net temp-mail.org temp-mail.io tempmail.com tempmail.net ' +
  'tempmailo.com yopmail.com yopmail.net trashmail.com getnada.com maildrop.cc dispostable.com throwawaymail.com fakeinbox.com mintemail.com moakt.com mohmal.com ' +
  'emailondeck.com mailnesia.com tempr.email discard.email spamgourmet.com mailcatch.com burnermail.io minuteinbox.com fakemail.net tempail.com 1secmail.com').split(' '))
const TYPO: Record<string, string> = {
  'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.om': 'gmail.com', 'gmail.in': 'gmail.com', 'gmail.co.in': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmil.com': 'gmail.com',
  'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com', 'outloook.com': 'outlook.com', 'outlook.con': 'outlook.com', 'rediffmail.con': 'rediffmail.com',
}

export function emailError(input: string) {
  const email = input.trim().toLowerCase()
  if (!email) return 'Enter your email address.'
  const m = /^([a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*)@((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,})$/.exec(email)
  if (!m || m[1].length > 64) return 'Enter a valid email address, such as name@company.com.'
  const [, local, domain] = m
  if (TYPO[domain]) return `Did you mean ${local}@${TYPO[domain]}?`
  const fake = 'This does not look like a real email address. Enter the one you use.'
  if (FAKE_DOMAIN.has(domain) || /\.(test|example|invalid|local|localhost)$/.test(domain)) return fake
  const box = local.split('+')[0].replace(/[._-]/g, '')
  if (FAKE_LOCAL.has(box.replace(/\d+$/, '')) || /^(.)\1{2,}$/.test(box) || (/^\d{5,}$/.test(box) && isRun(box))) return fake
  // Gmail only issues names of 6 to 30 letters, digits and dots.
  if (/^(gmail|googlemail)\.com$/.test(domain) && !/^[a-z0-9]{6,30}$/.test(local.split('+')[0].replace(/\./g, ''))) return 'This Gmail address does not exist. Check the spelling.'
  return ''
}

export function validateEnquiry(input: Record<string, unknown>): { data?: Enquiry; errors: EnquiryErrors } {
  const str = (k: string, max: number) => (typeof input[k] === 'string' ? (input[k] as string).trim().slice(0, max) : '')
  const name = str('name', 100), phone = str('phone', 24), email = str('email', 160).toLowerCase()
  const size = str('size', 60), message = str('message', 4000)
  const rawInterest = str('interest', 60)
  const interest = (interests as readonly string[]).includes(rawInterest) ? rawInterest : 'Not sure yet'
  const errors: EnquiryErrors = {}
  if (name.length < 2 || !/\p{L}/u.test(name)) errors.name = 'Enter your name.'
  const pe = phoneError(phone), ee = emailError(email)
  if (pe) errors.phone = pe
  if (ee) errors.email = ee
  if (input.consent !== true) errors.consent = 'Tick the box so we can contact you.'
  const leadScore = typeof input.leadScore === 'number' ? input.leadScore : undefined
  const leadCategory = typeof input.leadCategory === 'string' ? input.leadCategory.slice(0, 20) : undefined
  return Object.keys(errors).length ? { errors }
    : { data: { name, phone: parsePhone(phone)!.full, email, interest, size, message, consent: true, leadScore, leadCategory,
        budget: str('budget', 60), transaction: str('transaction', 30), company: str('company', 120), form: input.form === 'popup' ? 'popup' : undefined }, errors }
}
