-- Apply after the billing and demo migrations in an isolated Supabase project.
begin;
create table if not exists public.strategies (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 robot_name text not null, experience_level text not null default 'beginner',
 graph_json jsonb not null, validation_state jsonb not null default '{}',
 canvas_active boolean not null default false, plain_english_summary text,
 drawdown_guardrail jsonb not null default '{}', version integer not null default 1 check (version > 0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists strategies_by_owner_updated on public.strategies(user_id,updated_at desc);
create table if not exists public.workspace_guardrails (
 id uuid primary key default gen_random_uuid(), user_id uuid unique not null references auth.users(id) on delete cascade,
 risk_percent numeric default 1 check(risk_percent between 0.5 and 2),
 drawdown_alert_pct numeric default 5 check(drawdown_alert_pct between 1 and 15),
 circuit_breaker_alert boolean default true, vps_routing_mode text default 'demo_default' check(vps_routing_mode='demo_default'),
 daily_sma_period int default 20, daily_rsi_period int default 14, h4_rsi_period int default 14,
 norm_lookback int default 50, max_sigma_band numeric default 2, atr_period int default 14,
 atr_sl_mult numeric default 1.5, atr_tp_mult numeric default 3,
 created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists public.legal_consents (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 policy_version text not null, accepted_terms boolean not null check(accepted_terms),
 accepted_no_advice boolean not null check(accepted_no_advice),
 accepted_hypothetical_risk boolean not null check(accepted_hypothetical_risk),
 ip_address text, created_at timestamptz not null default now()
);
create table if not exists public.support_tickets (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 user_email text, user_tier text, category text, status text not null, user_issue text not null,
 ai_first_response text, workspace_snapshot jsonb, backoffice_action_plan jsonb,
 created_at timestamptz default now(), updated_at timestamptz default now()
);
do $$
declare resource text;
begin
 foreach resource in array array['strategies','workspace_guardrails','legal_consents','support_tickets','workspace_demo_trials'] loop
  execute format('alter table public.%I enable row level security',resource);
  execute format('revoke all on public.%I from public,anon,authenticated',resource);
  execute format('grant all on public.%I to service_role',resource);
  execute format('create policy launch_owner on public.%I for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid())',resource);
  execute format('create policy launch_owner_boundary on public.%I as restrictive for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid())',resource);
 end loop;
end $$;
grant select,insert,update on public.strategies,public.workspace_guardrails to authenticated;
grant select,insert on public.legal_consents to authenticated;
grant select(id,status,user_id),insert,update(status,updated_at) on public.support_tickets to authenticated;
grant select on public.workspace_demo_trials to authenticated;

create table public.builder_downloads (
 user_id uuid not null references auth.users(id) on delete cascade,
 request_id uuid not null, issued_at timestamptz not null default now(),
 primary key(user_id,request_id)
);
create index builder_downloads_owner_date on public.builder_downloads(user_id,issued_at);
alter table public.builder_downloads enable row level security;
revoke all on public.builder_downloads from public,anon,authenticated;
-- Counts requested visual-builder downloads only. Preview text and giveaways remain free.
create function public.reserve_builder_download(request_key uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
 account uuid := auth.uid();
 plan text;
 quota int;
 period_start timestamptz := date_trunc('month', now() at time zone 'UTC') at time zone 'UTC';
begin
 if account is null or request_key is null then raise exception 'Sign in required'; end if;
 perform public.billing_summary();
 select subscription_tier into strict plan from public.credit_wallets where user_id=account for update;
 if exists(select 1 from public.builder_downloads where user_id=account and request_id=request_key) then return true; end if;
 quota := case plan when 'free' then 1 when 'starter_9' then 10 when 'pro_29' then null when 'advanced_99' then null else 0 end;
 if quota is not null and (select count(*) from public.builder_downloads where user_id=account and issued_at>=period_start)>=quota then return false; end if;
 insert into public.builder_downloads(user_id,request_id) values(account,request_key);
 return true;
end $$;
revoke all on function public.reserve_builder_download(uuid) from public,anon;
grant execute on function public.reserve_builder_download(uuid) to authenticated;
commit;
