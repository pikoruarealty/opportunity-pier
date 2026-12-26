import { createHash } from 'node:crypto'
import { appendFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { after } from 'next/server'
import { validateEnquiry } from '@/lib/enquiry'
import { leadsTable, sb, supabaseReady } from '@/lib/server/supabase'
import { phoneTokenValid, tenDigits } from '@/lib/server/token'
import { notifyTeam, thankLead } from '@/lib/server/brevo'

export const runtime = 'nodejs'

const recent = new Map<string, number[]>()
const WINDOW = 10 * 60_000
const LIMIT = 5

function limited(key: string) {
  const now = Date.now()
  if (recent.size > 5000) recent.clear()
  const hits = (recent.get(key) ?? []).filter((t) => now - t < WINDOW)
  hits.push(now)
  recent.set(key, hits)
  return hits.length > LIMIT
}

type LeadIn = {
  name: string; phone: string; email: string; interest: string; size: string; message: string
  score: number | null; category: string | null; verified: boolean; source: string; url: string | null; ip: string; ua: string
}

/**
 * Save to the shared Supabase leads table. Two layouts are supported:
 *  1. our own (project_slug, name, ...), created by supabase/migrations
 *  2. the existing shared CRM layout (source, first_name, last_name, requirement, ip_hash, ...)
 * Layout 2 is used automatically when the table does not have our columns.
 */
async function saveLead(l: LeadIn) {
  try {
    return await sb(leadsTable(), {
      method: 'POST', prefer: 'return=minimal',
      body: {
        project_slug: l.source, name: l.name, phone: l.phone, email: l.email || null, interest: l.interest, size: l.size || null,
        message: l.message || null, lead_score: l.score, lead_category: l.category, phone_verified: l.verified, source_url: l.url,
      },
    })
  } catch (e) {
    if (!/42703|does not exist|PGRST204/.test(e instanceof Error ? e.message : '')) throw e
  }
  const [first, ...rest] = l.name.trim().split(/\s+/)
  const digits = l.phone.replace(/\D/g, '')
  const notes = [`Project: The Opportunity Pier (${l.source})`, l.message, l.size && `Size needed: ${l.size}`, l.category && `Lead grade: ${l.category} (${l.score} pts)`, l.url && `Page: ${l.url}`].filter(Boolean).join('\n')
  return sb(leadsTable(), {
    method: 'POST', prefer: 'return=minimal',
    body: {
      source: process.env.LEAD_SOURCE || (l.verified ? 'OTP access form' : 'Website contact form'), first_name: first || l.name, last_name: rest.join(' ') || null,
      email: l.email || `${digits.slice(-10)}@no-email.oppier.in`,
      country_code: '+91', phone: digits.slice(-10), requirement: l.interest, message: notes || null,
      verified_at: l.verified ? new Date().toISOString() : null,
      ip_hash: createHash('sha256').update(`${l.ip}:${process.env.OTP_SECRET ?? 'oppier'}`).digest('hex'),
      user_agent: l.ua,
    },
  })
}

export async function POST(req: Request) {
  const raw = await req.text()
  if (raw.length > 10_000) return Response.json({ error: 'That message is too long.' }, { status: 413 })
  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw)
    if (!body || typeof body !== 'object') throw new Error()
  } catch {
    return Response.json({ error: 'The form could not be read.' }, { status: 400 })
  }
  // Filled only by bots; answered as accepted so they do not adapt.
  if (body.company_website) return Response.json({ ok: true })

  const { data, errors } = validateEnquiry(body)
  if (!data) return Response.json({ errors }, { status: 422 })
  if (limited(req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local')) {
    return Response.json({ error: 'Several enquiries were just sent from this connection. Try again in ten minutes.' }, { status: 429 })
  }

  const phoneVerified = phoneTokenValid(body.verifyToken, tenDigits(data.phone))
  const record = { ...data, phoneVerified, receivedAt: new Date().toISOString() }
  const { ENQUIRY_WEBHOOK_URL: hook, ENQUIRY_FILE: file } = process.env
  try {
    if (supabaseReady()) {
      await saveLead({
        name: data.name, phone: data.phone, email: data.email || '', interest: data.interest, size: data.size || '', message: data.message || '',
        score: data.leadScore ?? null, category: data.leadCategory ?? null, verified: phoneVerified,
        source: process.env.LEAD_PROJECT_SLUG || 'opportunity-pier', url: req.headers.get('referer')?.slice(0, 300) ?? null,
        ip: req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local', ua: (req.headers.get('user-agent') ?? '').slice(0, 300),
      })
    } else if (hook) {
      const res = await fetch(hook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(record), signal: AbortSignal.timeout(8000) })
      if (!res.ok) throw new Error(`webhook ${res.status}`)
    } else if (file) {
      await mkdir(dirname(file), { recursive: true })
      await appendFile(file, JSON.stringify(record) + '\n')
    } else {
      throw new Error('no enquiry destination configured')
    }
  } catch (e) {
    console.error('[enquiry]', e instanceof Error ? e.message : e)
    // Only the database error code reaches the visitor, so a screenshot is enough to find the cause.
    const ref = /"code":"(\w+)"/.exec(e instanceof Error ? e.message : '')?.[1]
    return Response.json({ error: `Your enquiry was not sent because our inbox is unavailable. Your details are still here, so try again shortly.${ref ? ` (Ref: ${ref})` : ''}` }, { status: 503 })
  }
  // Emails never hold up or fail the enquiry: the lead is already saved.
  after(async () => {
    const results = await Promise.allSettled([notifyTeam({ ...data, phoneVerified }), thankLead(data)])
    results.forEach((r) => r.status === 'rejected' && console.error('[brevo]', r.reason instanceof Error ? r.reason.message : r.reason))
  })
  return Response.json({ ok: true })
}
