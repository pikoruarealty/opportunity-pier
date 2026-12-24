-- Shared across micro-sites: every lead carries the site it came from in project_slug.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  project_slug text not null,
  name text not null,
  phone text not null,
  email text,
  interest text,
  size text,
  message text,
  lead_score int,
  lead_category text,
  phone_verified boolean not null default false,
  source_url text,
  created_at timestamptz not null default now()
);
create index if not exists leads_project_created_idx on public.leads (project_slug, created_at desc);
create index if not exists leads_phone_idx on public.leads (phone);

-- One row per OTP sent (2Factor session id), used for rate limits and attempt limits.
create table if not exists public.otp_sessions (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  session_id text not null,
  attempts int not null default 0,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists otp_sessions_phone_created_idx on public.otp_sessions (phone, created_at desc);

-- Only the server (service role) touches these. No public policies.
alter table public.leads enable row level security;
alter table public.otp_sessions enable row level security;
