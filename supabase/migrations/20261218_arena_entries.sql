-- Robot Development Arena Entries Table
create table if not exists public.arena_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  username text not null,
  strategy_name text not null,
  symbol text not null default 'XAUUSD',
  preset_id text,
  risk_cap_pct numeric not null default 2.0,
  profit_factor numeric,
  win_rate numeric,
  max_drawdown_pct numeric,
  net_return_pct numeric,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  lucky_draw_eligible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_arena_entries_user_id on public.arena_entries(user_id);
create index if not exists idx_arena_entries_status on public.arena_entries(status);

alter table public.arena_entries enable row level security;

drop policy if exists "Allow public read arena entries" on public.arena_entries;
create policy "Allow public read arena entries"
  on public.arena_entries for select
  using (true);

drop policy if exists "Allow users insert own arena entries" on public.arena_entries;
create policy "Allow users insert own arena entries"
  on public.arena_entries for insert
  with check (auth.uid() = user_id);

drop policy if exists "Allow users update own arena entries" on public.arena_entries;
create policy "Allow users update own arena entries"
  on public.arena_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
