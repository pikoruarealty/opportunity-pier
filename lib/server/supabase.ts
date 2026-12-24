/** Minimal Supabase REST client (service role, server only). */
const base = () => (process.env.SUPABASE_URL ?? '').replace(/\/$/, '')
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''

export const supabaseReady = () => Boolean(base() && key())
export const leadsTable = () => process.env.SUPABASE_LEADS_TABLE || 'leads'

export async function sb<T = unknown>(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}): Promise<T> {
  const res = await fetch(`${base()}/rest/v1/${path}`, {
    method: init.method ?? 'GET',
    headers: {
      apikey: key(),
      authorization: `Bearer ${key()}`,
      'content-type': 'application/json',
      ...(init.prefer ? { prefer: init.prefer } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`supabase ${res.status}: ${(await res.text()).slice(0, 200)}`)
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}
