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

/**
 * Insert into the shared leads table. If that table lacks some of our columns, those fields are
 * dropped one by one and appended to the message, so a lead is never lost to a schema difference.
 */
async function saveLead(row: Record<string, unknown>) {
  const base = typeof row.message === 'string' ? row.message : ''
  const extras: string[] = []
  for (let i = 0; i < 12; i++) {
    try {
      return await sb(leadsTable(), { method: 'POST', prefer: 'return=minimal', body: row })
    } catch (e) {
      const m = e instanceof Error ? e.message : ''
      const col = /column [\w.]*?(\w+) does not exist/.exec(m)?.[1] ?? /Could not find the '(\w+)' column/.exec(m)?.[1]
      if (!col || !(col in row)) throw e
      const v = row[col]
      delete row[col]
      if (col !== 'message' && v !== null && v !== undefined && v !== '') extras.push(`${col}: ${v}`)
      if ('message' in row) row.message = [base, ...extras].filter(Boolean).join('\n')
    }
  }
  throw new Error('leads: could not match table columns')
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
        project_slug: process.env.LEAD_PROJECT_SLUG || 'opportunity-pier',
        name: data.name, phone: data.phone, email: data.email || null, interest: data.interest, size: data.size || null,
        message: data.message || null, lead_score: data.leadScore ?? null, lead_category: data.leadCategory ?? null,
        phone_verified: phoneVerified, source_url: req.headers.get('referer')?.slice(0, 300) ?? null,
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
    return Response.json({ error: 'Your enquiry was not sent because our inbox is unavailable. Your details are still here, so try again shortly.' }, { status: 503 })
  }
  // Emails never hold up or fail the enquiry: the lead is already saved.
  after(async () => {
    const results = await Promise.allSettled([notifyTeam({ ...data, phoneVerified }), thankLead(data)])
    results.forEach((r) => r.status === 'rejected' && console.error('[brevo]', r.reason instanceof Error ? r.reason.message : r.reason))
  })
  return Response.json({ ok: true })
}
