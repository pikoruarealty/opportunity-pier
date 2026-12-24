import type { Enquiry } from '@/lib/enquiry'

/** Used for both sender and lead inbox when the env vars are not set. */
const DEFAULT_EMAIL = 'luxuryrealestateahmedabad@gmail.com'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))

async function send(payload: Record<string, unknown>) {
  const apiKey = process.env.BREVO_API_KEY || process.env.BREVO_API
  const email = process.env.BREVO_SENDER_EMAIL || DEFAULT_EMAIL
  if (!apiKey || !email) {
    throw new Error(`not configured: missing ${[!apiKey && 'BREVO_API_KEY (or BREVO_API)', !email && 'BREVO_SENDER_EMAIL'].filter(Boolean).join(' and ')}`)
  }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: { email, name: process.env.BREVO_SENDER_NAME || 'The Opportunity Pier' }, ...payload }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300)
    const hint = res.status === 401 ? ' (API key invalid: use a v3 API key, not an SMTP key)'
      : res.status === 400 && /sender/i.test(detail) ? ` (sender ${email} is not a verified sender in Brevo)`
      : res.status === 403 ? ' (IP blocked: turn off Brevo Authorised IPs, Vercel IPs change)' : ''
    throw new Error(`brevo ${res.status}: ${detail}${hint}`)
  }
}

/** Lead details to the team inbox. */
export async function notifyTeam(lead: Enquiry & { phoneVerified: boolean }) {
  const to = (process.env.LEAD_NOTIFY_EMAIL || DEFAULT_EMAIL).split(',').map((e) => e.trim()).filter(Boolean)
  if (!to.length) throw new Error('not configured: LEAD_NOTIFY_EMAIL is empty, so no team email was sent')
  const rows: [string, string][] = [
    ['Name', lead.name], ['Phone', `${lead.phone}${lead.phoneVerified ? ' (OTP verified)' : ' (not verified)'}`], ['Email', lead.email || '-'],
    ['Interest', lead.interest], ['Size', lead.size || '-'], ['Grade', lead.leadCategory ? `${lead.leadCategory} (${lead.leadScore} pts)` : '-'],
  ]
  const html = `<h2>New lead: ${esc(lead.name)}</h2><table cellpadding="6">${rows.map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v)}</td></tr>`).join('')}</table><pre style="font:14px/1.5 sans-serif;white-space:pre-wrap">${esc(lead.message || '')}</pre>`
  await send({ to: to.map((email) => ({ email })), ...(lead.email ? { replyTo: { email: lead.email, name: lead.name } } : {}), subject: `${lead.leadCategory ? `[${lead.leadCategory}] ` : ''}New lead: ${lead.name} (${lead.interest})`, htmlContent: html })
}

/** Thank-you to the person who enquired. */
export async function thankLead(lead: Enquiry) {
  if (!lead.email) return
  const first = esc(lead.name.split(' ')[0])
  const html = `<div style="font:16px/1.6 Georgia,serif;color:#06241f;max-width:560px"><p>Dear ${first},</p><p>Thank you for your interest in The Opportunity Pier on the Sabarmati Riverfront. We have received your enquiry about ${esc(lead.interest.toLowerCase())}.</p><p>Our team will call you shortly with availability, floor plans and a time to visit the site.</p><p>Warm regards,<br/>The Opportunity Pier team</p></div>`
  await send({ to: [{ email: lead.email, name: lead.name }], subject: 'Thank you for your enquiry, The Opportunity Pier', htmlContent: html })
}
