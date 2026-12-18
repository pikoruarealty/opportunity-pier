import { appendFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { validateEnquiry } from '@/lib/enquiry'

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

  const record = { ...data, receivedAt: new Date().toISOString() }
  const { ENQUIRY_WEBHOOK_URL: hook, ENQUIRY_FILE: file } = process.env
  try {
    if (hook) {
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
  return Response.json({ ok: true })
}
