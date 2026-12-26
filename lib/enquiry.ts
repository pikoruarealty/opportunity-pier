import { interests } from './content'

export type Enquiry = {
  name: string; phone: string; email: string; interest: string; size: string
  message: string; consent: true
  leadScore?: number; leadCategory?: string
}
export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>

export function validateEnquiry(input: Record<string, unknown>): { data?: Enquiry; errors: EnquiryErrors } {
  const str = (k: string, max: number) => (typeof input[k] === 'string' ? (input[k] as string).trim().slice(0, max) : '')
  const name = str('name', 100), phone = str('phone', 24), email = str('email', 160)
  const size = str('size', 60), message = str('message', 4000)
  const rawInterest = str('interest', 60)
  const interest = (interests as readonly string[]).includes(rawInterest) ? rawInterest : 'Not sure yet'
  const errors: EnquiryErrors = {}
  const digits = phone.replace(/\D/g, '')
  if (name.length < 2) errors.name = 'Enter your name.'
  if (!/^[+\d\s()-]+$/.test(phone) || digits.length < 10 || digits.length > 15) errors.phone = 'Enter a phone number with at least 10 digits.'
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Check the email address, or leave it blank.'
  if (input.consent !== true) errors.consent = 'Tick the box so we can contact you.'
  const leadScore = typeof input.leadScore === 'number' ? input.leadScore : undefined
  const leadCategory = typeof input.leadCategory === 'string' ? input.leadCategory.slice(0, 20) : undefined
  return Object.keys(errors).length ? { errors } : { data: { name, phone, email, interest, size, message, consent: true, leadScore, leadCategory }, errors }
}
