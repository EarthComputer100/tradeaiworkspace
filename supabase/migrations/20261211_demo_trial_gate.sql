create table if not exists public.workspace_demo_trials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  strategy_id text not null,
  routing_mode text not null default 'demo_default' check (routing_mode in ('demo_default', 'live_consented')),
  demo_started_at timestamptz not null default now(),
  closed_demo_trades integer not null default 0 check (closed_demo_trades >= 0),
  max_demo_drawdown_pct numeric(6,2) not null default 0.00 check (max_demo_drawdown_pct >= 0),
  critical_errors_count integer not null default 0 check (critical_errors_count >= 0),
  live_consent_acknowledged boolean not null default false,
  live_bridge_unlocked boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, strategy_id)
);

create index if not exists idx_workspace_demo_trials_user_strategy
  on public.workspace_demo_trials (user_id, strategy_id);