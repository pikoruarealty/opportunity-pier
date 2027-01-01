/** Minimal Supabase REST client (service role, server only). */
const base = () => (process.env.SUPABASE_URL ?? '').trim().replace(/\/(rest\/v1)?\/?$/, '')
const key = () => (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim()

export const supabaseReady = () => Boolean(base() && key())
/** The one table every micro-site saves to. Its structure is fixed: this site fits its data to it. */
export const MICROSITE_TABLE = 'microsite_leads'
/** The older table, used only if the shared one refuses a lead, so the lead is not lost. */
export const leadsTable = () => process.env.SUPABASE_LEADS_TABLE || 'leads'

export async function sb<T = unknown>(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}): Promise<T> {
  const res = await fetch(`${base()}/rest/v1/${path}`, {
    method: init.method ?? 'GET',
    headers: {
      apikey: key(),
      // New-style sb_secret_ keys are not JWTs and must go in apikey only.
      ...(key().startsWith('eyJ') ? { authorization: `Bearer ${key()}` } : {}),
      'content-type': 'application/json',
      ...(init.prefer ? { prefer: init.prefer } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`supabase ${res.status}: ${(await res.text()).slice(0, 300)}`)
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}
