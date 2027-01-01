import { leadsTable, MICROSITE_TABLE, sb, supabaseReady } from '@/lib/server/supabase'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Setup check: reports which pieces are configured. Never returns secret values. */
export async function GET() {
  const env = process.env
  const out: Record<string, unknown> = {
    otpKey: Boolean(env.TWOFACTOR_API_KEY || env.TWO_FACTOR_API_KEY),
    otpSecret: Boolean(env.OTP_SECRET),
    brevoKey: Boolean(env.BREVO_API_KEY || env.BREVO_API),
    supabaseUrl: Boolean(env.SUPABASE_URL),
    supabaseKey: Boolean(env.SUPABASE_SERVICE_ROLE_KEY),
  }
  if (supabaseReady()) {
    for (const [name, table] of [['leadsTable', leadsTable()], ['otpTable', 'otp_sessions']] as const) {
      try { await sb(`${table}?select=id&limit=1`); out[name] = 'ok' }
      catch (e) {
        const m = e instanceof Error ? e.message : ''
        out[name] = /404|42P01|PGRST205|does not exist/.test(m) ? (table === 'otp_sessions' ? 'missing (optional: OTP still works without it)' : 'missing: run the SQL migration')
          : /401|403|JWT|Invalid API key/i.test(m) ? 'rejected: wrong SUPABASE_URL or service_role key'
          : 'error'
      }
    }
  }
  if (supabaseReady()) {
    try {
      await sb(`${MICROSITE_TABLE}?select=job_id,site,name,first_name,last_name,company,phone,email,requirement,budget,message,source,verified_at&limit=1`)
      out.micrositeLeads = 'ok'
    } catch (e) {
      const m = e instanceof Error ? e.message : ''
      out.micrositeLeads = /42P01|PGRST205/.test(m) ? 'missing: SUPABASE_URL points to another project' : /"code":"(\w+)"/.exec(m)?.[1] ?? 'error'
    }
  }
  if (supabaseReady() && out.leadsTable === 'ok') {
    try { await sb(`${leadsTable()}?select=project_slug,name,phone,email,interest,size,message,lead_score,lead_category,phone_verified,source_url&limit=1`); out.leadsColumns = 'ok' }
    catch (e) { out.leadsColumns = (e instanceof Error ? e.message : 'error').replace(/^supabase /, '').slice(0, 220) }
  }
  if (supabaseReady()) {
    try {
      const spec = await sb<{ definitions?: Record<string, { properties?: Record<string, unknown>; required?: string[] }> }>('')
      const def = spec?.definitions?.[leadsTable()]
      if (def) { out.leadsHave = Object.keys(def.properties ?? {}); out.leadsRequired = def.required ?? [] }
    } catch { /* column listing is optional */ }
  }
  if (env.BREVO_API_KEY || env.BREVO_API) {
    try {
      const r = await fetch('https://api.brevo.com/v3/account', { headers: { 'api-key': (env.BREVO_API_KEY || env.BREVO_API)!, accept: 'application/json' }, signal: AbortSignal.timeout(8000) })
      out.brevoAuth = r.ok ? 'ok' : r.status === 401 ? 'rejected: use the v3 API key' : `error ${r.status}`
    } catch { out.brevoAuth = 'unreachable' }
  }
  return Response.json(out, { headers: { 'cache-control': 'no-store' } })
}
