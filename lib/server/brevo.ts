import type { Enquiry } from '@/lib/enquiry'

/** Used for both sender and lead inbox when the env vars are not set. */
const DEFAULT_EMAIL = 'luxuryrealestateahmedabad@gmail.com'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))

export const mailConfigured = () => Boolean(process.env.BREVO_API_KEY || process.env.BREVO_API)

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
export async function notifyTeam(lead: Enquiry & { phoneVerified: boolean; emailVerified: boolean }) {
  const to = (process.env.LEAD_NOTIFY_EMAIL || DEFAULT_EMAIL).split(',').map((e) => e.trim()).filter(Boolean)
  if (!to.length) throw new Error('not configured: LEAD_NOTIFY_EMAIL is empty, so no team email was sent')
  const rows: [string, string][] = [
    ['Name', lead.name], ['Phone', `${lead.phone}${lead.phoneVerified ? ' (OTP verified)' : ' (not verified)'}`], ['Email', `${lead.email || '-'}${lead.emailVerified ? ' (verified by code)' : ''}`],
    ['Interest', lead.interest], ['Size', lead.size || '-'], ['Grade', lead.leadCategory ? `${lead.leadCategory} (${lead.leadScore} pts)` : '-'],
  ]
  const html = `<h2>New lead: ${esc(lead.name)}</h2><table cellpadding="6">${rows.map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v)}</td></tr>`).join('')}</table><pre style="font:14px/1.5 sans-serif;white-space:pre-wrap">${esc(lead.message || '')}</pre>`
  await send({ to: to.map((email) => ({ email })), ...(lead.email ? { replyTo: { email: lead.email, name: lead.name } } : {}), subject: `${lead.leadCategory ? `[${lead.leadCategory}] ` : ''}New lead: ${lead.name} (${lead.interest})`, htmlContent: html })
}

/** One-time code for buyers whose number is outside India. */
export async function mailCode(email: string, code: string) {
  await send({
    to: [{ email }], subject: `${code} is your code for The Opportunity Pier`,
    textContent: `Your verification code is ${code}. It is valid for 10 minutes.\n\nIf you did not ask for it, ignore this email.\n\nThe Opportunity Pier`,
    htmlContent: `<div style="font:17px/1.6 Georgia,serif;color:#06241f;padding:24px"><p>Your verification code for The Opportunity Pier is</p><p style="font-size:32px;letter-spacing:.2em;margin:12px 0"><b>${code}</b></p><p>It is valid for 10 minutes. If you did not ask for it, ignore this email.</p></div>`,
  })
}

/** Thank-you to the person who enquired. */
export async function thankLead(lead: Enquiry) {
  if (!lead.email) return
  const first = esc(lead.name.split(' ')[0])
  const interest = esc(lead.interest.toLowerCase())
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#f5f1ea">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f1ea;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td style="background:#06241f;padding:30px 36px;text-align:center"><div style="font:600 13px/1 Georgia,serif;letter-spacing:.28em;color:#d9b45f;text-transform:uppercase">The Opportunity Pier</div><div style="font:12px/1 Arial,sans-serif;letter-spacing:.18em;color:#c6d3cd;margin-top:10px;text-transform:uppercase">Sabarmati Riverfront, Ahmedabad</div></td></tr>
<tr><td style="padding:40px 36px 8px;font:17px/1.7 Georgia,serif;color:#06241f">
<p style="margin:0 0 18px;font-size:26px;line-height:1.25">Dear ${first},</p>
<p style="margin:0 0 16px">Thank you for your interest in The Opportunity Pier. We have received your enquiry about <b>${interest}</b>.</p>
<p style="margin:0 0 16px">Our team will call you shortly with availability, floor plans and a convenient time to visit the site.</p>
</td></tr>
<tr><td style="padding:8px 36px 36px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #d9b45f"><tr><td style="padding-top:20px;font:15px/1.6 Georgia,serif;color:#26403a">Warm regards,<br/><b style="color:#06241f">The Opportunity Pier team</b></td></tr></table></td></tr>
<tr><td style="background:#06241f;padding:20px 36px;text-align:center;font:12px/1.6 Arial,sans-serif;color:#c6d3cd">Grade A offices, high-street retail and terrace dining in a 130-metre (427 ft) riverfront tower.<br/>Images are architectural representations. Details are indicative.</td></tr>
</table></td></tr></table></body></html>`
  const text = `Dear ${lead.name.split(' ')[0]},\n\nThank you for your interest in The Opportunity Pier. We have received your enquiry about ${lead.interest.toLowerCase()}.\n\nOur team will call you shortly with availability, floor plans and a time to visit the site.\n\nWarm regards,\nThe Opportunity Pier team`
  await send({ to: [{ email: lead.email, name: lead.name }], subject: 'Thank you for your enquiry, The Opportunity Pier', htmlContent: html, textContent: text })
}
