create table if not exists public.arena_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 40),
  strategy_name text not null check (char_length(strategy_name) between 2 and 60),
  preset_id text not null check (preset_id in ('gold_macd_30m_10m', 'gold_macd_1h_2h', 'gold_macd_1h_4h')),
  symbol text not null default 'XAUUSD',
  net_return_pct numeric(8,2) not null,
  max_drawdown_pct numeric(6,2) not null check (max_drawdown_pct >= 0 and max_drawdown_pct <= 10),
  daily_loss_max_pct numeric(6,2) not null check (daily_loss_max_pct >= 0 and daily_loss_max_pct <= 5),
  risk_per_trade_pct numeric(5,2) not null check (risk_per_trade_pct > 0 and risk_per_trade_pct <= 2),
  consistency_score numeric(5,2) not null check (consistency_score between 0 and 100),
  robustness_score numeric(5,2) not null check (robustness_score between 0 and 100),
  trade_count integer not null check (trade_count >= 10),
  final_score numeric(6,2) not null,
  challenge_slug text not null default 'founding-xauusd-dec-2026',
  created_at timestamptz not null default now(),
  unique (user_id, challenge_slug)
);

alter table public.arena_entries enable row level security;

create policy "Public leaderboard read"
  on public.arena_entries for select
  using (true);

create policy "Authenticated users submit own entry"
  on public.arena_entries for insert
  with check (auth.uid() = user_id);
