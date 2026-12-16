-- Schema only. No accounts, active telemetry secrets or linked brokers are created.
begin;
create table if not exists public.user_strategies(
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 name text not null, strategy_params jsonb not null, tier_code text not null
 check(tier_code in ('tier_1_capital_preservation','tier_2_core_session','tier_3_multi_asset_divergence','tier_4_high_freq_volatility')),
 created_at timestamptz not null default now());
alter table public.user_strategies enable row level security;
revoke all on public.user_strategies from public,anon,authenticated;
grant select on public.user_strategies to authenticated;
create policy read_own_preset on public.user_strategies for select to authenticated using(user_id=auth.uid());
create policy preset_boundary on public.user_strategies as restrictive for select to authenticated using(user_id=auth.uid());
create table if not exists public.strategy_presets(
 tier_code text primary key, display_name text not null, archetype text, min_subscription_tier text,
 is_multi_pair boolean, config_json jsonb not null);
alter table public.strategy_presets enable row level security;
create table if not exists public.ea_status_pings(
 strategy_id text primary key, user_id uuid not null references auth.users(id) on delete cascade,
 webhook_secret text not null unique check(length(webhook_secret)>=32), broker_symbol text,
 current_equity numeric, peak_equity numeric, current_drawdown_pct numeric, drawdown_limit_pct numeric check(drawdown_limit_pct between 1 and 15),
 open_positions_count int, last_mt5_error int, alert_triggered boolean default false,
 last_ping_at timestamptz, updated_at timestamptz default now());
alter table public.ea_status_pings enable row level security;
create table if not exists public.ea_heartbeats(
 strategy_id uuid primary key references public.strategies(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 webhook_secret text unique not null check(length(webhook_secret)>=32), broker_symbol text,
 current_equity numeric, peak_equity numeric, current_drawdown_pct numeric, open_positions_count int,
 last_error_code int, last_heartbeat_at timestamptz);
alter table public.ea_heartbeats enable row level security;
revoke all on public.ea_status_pings,public.ea_heartbeats,public.strategy_presets from public,anon,authenticated;
grant all on public.ea_status_pings,public.ea_heartbeats,public.strategy_presets,public.user_strategies to service_role;
commit;
