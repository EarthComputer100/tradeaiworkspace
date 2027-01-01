-- Remote EA Kill Switch & Safety Compliance Overrides
create table if not exists public.robot_safety_overrides (
  robot_id text primary key,
  status text not null default 'active' check (status in ('active', 'paused_safety')),
  risk_cap_pct numeric not null default 2.0,
  audit_note text,
  updated_at timestamptz not null default now()
);

alter table public.robot_safety_overrides enable row level security;

-- Allow authenticated users / service role to read status (for MT5 WebRequest polling)
drop policy if exists "Allow read robot safety status" on public.robot_safety_overrides;
create policy "Allow read robot safety status"
  on public.robot_safety_overrides for select
  using (true);

-- Restrict writes to authenticated admin / service role
drop policy if exists "Allow authenticated write robot safety status" on public.robot_safety_overrides;
create policy "Allow authenticated write robot safety status"
  on public.robot_safety_overrides for all
  using (auth.role() = 'authenticated' or auth.role() = 'service_role')
  with check (auth.role() = 'authenticated' or auth.role() = 'service_role');
