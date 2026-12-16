begin;
create table if not exists public.credit_wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  subscription_tier text not null default 'free',
  monthly_credits integer not null default 0,
  topup_credits integer not null default 0
);
alter table public.credit_wallets
  add column if not exists paddle_customer_id text,
  add column if not exists paddle_subscription_id text,
  add column if not exists billing_status text,
  add column if not exists status_time timestamptz,
  add column if not exists cycle_time timestamptz,
  add column if not exists cycle_transaction text,
  add column if not exists referral_code uuid default gen_random_uuid();
create unique index if not exists wallet_owner_billing on public.credit_wallets(user_id);
create unique index if not exists wallet_code on public.credit_wallets(referral_code);
create unique index if not exists wallet_paddle_customer on public.credit_wallets(paddle_customer_id);
alter table public.credit_wallets enable row level security;
revoke all on public.credit_wallets from public, anon, authenticated;
grant select on public.credit_wallets to authenticated;
create policy wallet_self_read on public.credit_wallets for select to authenticated using (user_id=auth.uid());

create table public.billing_referrals (
  invitee uuid primary key references auth.users(id) on delete cascade,
  inviter uuid not null references auth.users(id) on delete cascade,
  check(invitee<>inviter)
);
create index billing_inviter on public.billing_referrals(inviter);
create table public.billing_checkouts (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,price_id text not null,transaction_id text unique,
  created_at timestamptz not null default now(), paid boolean not null default false
);
create index checkout_owner on public.billing_checkouts(user_id,created_at);
create table public.billing_events (
  event_id text primary key, user_id uuid not null, kind text not null,
  occurred_at timestamptz not null, transaction_id text, subscription_id text
);
create table public.billing_payments (
  transaction_id text primary key, user_id uuid not null, subscription_id text,
  paid_at timestamptz not null, credits integer not null, reversed boolean not null default false
);
create index payments_owner on public.billing_payments(user_id);
alter table public.billing_referrals enable row level security;
alter table public.billing_checkouts enable row level security;
alter table public.billing_events enable row level security;
alter table public.billing_payments enable row level security;
revoke all on public.billing_referrals,public.billing_checkouts,public.billing_events,public.billing_payments from public,anon,authenticated;
grant all on public.credit_wallets,public.billing_referrals,public.billing_checkouts,public.billing_events,public.billing_payments to service_role;

-- Capture exactly once, before user metadata can be edited. Invalid invitations never block signup.
create function public.capture_invite() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.billing_referrals(invitee,inviter)
    select new.id,user_id from public.credit_wallets
    where referral_code::text=new.raw_user_meta_data->>'invite_code' and user_id<>new.id
    on conflict do nothing;
  return new;
end $$;
create trigger billing_invite after insert on auth.users for each row execute function public.capture_invite();

create function public.billing_summary() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); result jsonb;
begin
  if u is null then raise exception 'Sign in required'; end if;
  insert into public.credit_wallets(user_id,subscription_tier,monthly_credits,topup_credits)
    values(u,'free',0,15) on conflict(user_id) do nothing;
  select jsonb_build_object('tier',subscription_tier,'status',billing_status,
    'monthly',monthly_credits,'topup',topup_credits,'portal',paddle_customer_id is not null,
    'code',referral_code,'confirmed',(
      select count(*) from public.billing_referrals r join auth.users a on a.id=r.invitee
      where inviter=u and a.email_confirmed_at is not null),
    'converted',(select count(*) from public.billing_referrals r join auth.users a on a.id=r.invitee
      where inviter=u and a.email_confirmed_at is not null and exists(
        select 1 from public.billing_payments p where p.user_id=r.invitee and p.subscription_id is not null and not p.reversed)))
    into result from public.credit_wallets where user_id=u;
  return result;
end $$;

create function public.reserve_checkout(owner_id uuid,purchase_kind text,price text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare c public.billing_checkouts%rowtype; w public.credit_wallets%rowtype;
begin
  insert into public.credit_wallets(user_id,subscription_tier,monthly_credits,topup_credits)
    values(owner_id,'free',0,15) on conflict(user_id) do nothing;
  select * into strict w from public.credit_wallets where user_id=owner_id for update;
  if purchase_kind='subscription' and (w.subscription_tier<>'free' or
    (w.paddle_subscription_id is not null and w.billing_status is distinct from 'canceled')) then return null; end if;
  select * into c from public.billing_checkouts where user_id=owner_id and kind=purchase_kind and not paid
    and created_at > now() - case when transaction_id is null then interval '30 seconds' else interval '30 minutes' end
    order by created_at desc limit 1;
  if found then
    if c.price_id<>price or c.transaction_id is null then return null; end if;
  else
    insert into public.billing_checkouts(user_id,kind,price_id) values(owner_id,purchase_kind,price) returning * into c;
  end if;
  return jsonb_build_object('id',c.id,'transaction_id',c.transaction_id);
end $$;

create function public.apply_paddle_event(event_data jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare
  u uuid; tx text:=event_data->>'transaction_id'; sub text:=event_data->>'subscription_id';
  customer text:=event_data->>'customer_id'; k text:=event_data->>'kind';
  stamp timestamptz:=(event_data->>'occurred_at')::timestamptz;
  plan text:=event_data->>'tier'; amount int:=(event_data->>'credits')::int;
  state text:=event_data->>'status'; w public.credit_wallets%rowtype;
  c public.billing_checkouts%rowtype; payment public.billing_payments%rowtype;
begin
  if k in ('reverse','review') then
    select * into strict payment from public.billing_payments where transaction_id=tx for update;
    u:=payment.user_id;
  else
    select * into c from public.billing_checkouts where transaction_id=tx;
    if found then
      if c.price_id<>event_data->>'price_id' or (c.kind='subscription')<>(sub is not null)
        then raise exception 'Checkout mismatch'; end if;
      u:=c.user_id;
    elsif sub is not null then
      select user_id into u from public.credit_wallets where paddle_subscription_id=sub and paddle_customer_id=customer;
      if u is null and exists(select 1 from public.billing_events where subscription_id=sub) then return; end if;
    end if;
  end if;
  if u is null then raise exception 'Awaiting authenticated checkout or subscription mapping'; end if;
  select * into strict w from public.credit_wallets where user_id=u for update;
  insert into public.billing_events(event_id,user_id,kind,occurred_at,transaction_id,subscription_id)
    values(event_data->>'event_id',u,k,stamp,tx,sub) on conflict do nothing;
  if not found or k='review' then return; end if;
  if k='reverse' then
    if payment.reversed then return; end if;
    update public.billing_payments set reversed=true where transaction_id=tx;
    if payment.subscription_id is null then
      update public.credit_wallets set topup_credits=greatest(0,topup_credits-payment.credits) where user_id=u;
    elsif w.cycle_transaction=tx then
      update public.credit_wallets set monthly_credits=0,subscription_tier='free',billing_status='refunded',
        status_time=greatest(status_time,stamp) where user_id=u;
    end if;
    return;
  end if;
  if w.paddle_customer_id is not null and w.paddle_customer_id<>customer then raise exception 'Customer mismatch'; end if;
  if k='payment' then
    insert into public.billing_payments(transaction_id,user_id,subscription_id,paid_at,credits)
      values(tx,u,sub,stamp,amount) on conflict do nothing;
    if not found then return; end if;
    update public.billing_checkouts set paid=true where transaction_id=tx;
    if sub is null then
      update public.credit_wallets set topup_credits=topup_credits+amount,paddle_customer_id=customer where user_id=u;
      return;
    end if;
  end if;
  if w.paddle_subscription_id is not null and w.paddle_subscription_id<>sub then
    if stamp<=w.status_time then return; end if;
    if w.billing_status<>'canceled' then raise exception 'Subscription conflict'; end if;
  end if;
  if k='state' then
    if stamp<=w.status_time then return; end if;
    if w.billing_status='refunded' and state='active' then return; end if;
    if w.billing_status='canceled' and w.paddle_subscription_id=sub then return; end if;
    update public.credit_wallets set paddle_customer_id=customer,paddle_subscription_id=sub,
      billing_status=state,status_time=stamp,
      subscription_tier=case when state='active' and exists(
        select 1 from public.billing_payments where user_id=u and subscription_id=sub and not reversed
        and transaction_id=w.cycle_transaction) then plan else 'free' end,
      monthly_credits=case when state='canceled' then 0 else monthly_credits end
      where user_id=u;
  elsif k='payment' and (w.cycle_time is null or stamp>w.cycle_time) then
    if w.billing_status='canceled' and (w.paddle_subscription_id=sub or stamp<=w.status_time) then return; end if;
    update public.credit_wallets set paddle_customer_id=customer,paddle_subscription_id=sub,
      monthly_credits=amount,cycle_time=stamp,cycle_transaction=tx,
      billing_status=case when stamp<w.status_time then w.billing_status else 'active' end,
      subscription_tier=case when stamp<w.status_time and w.billing_status<>'active' then 'free' else plan end,
      status_time=greatest(stamp,w.status_time) where user_id=u;
  end if;
end $$;

create table public.billing_usage(
  id uuid primary key default gen_random_uuid(),user_id uuid not null,
  action text not null,credits integer not null,remaining integer not null,
  spent_at timestamptz not null default now()
);
alter table public.billing_usage enable row level security;
revoke all on public.billing_usage from public,anon,authenticated;
grant select on public.billing_usage to service_role;

create function public.spend_wallet(owner_id uuid,cost integer,allowed_tiers text[],usage_action text) returns integer
language plpgsql security definer set search_path='' as $$
declare remaining int;
begin
  if cost<0 then raise exception 'Invalid cost'; end if;
  update public.credit_wallets set
    topup_credits=topup_credits-greatest(0,cost-monthly_credits),
    monthly_credits=greatest(0,monthly_credits-cost)
    where user_id=owner_id and subscription_tier=any(allowed_tiers) and monthly_credits+topup_credits>=cost
    returning monthly_credits+topup_credits into remaining;
  if remaining is not null and cost>0 then
    insert into public.billing_usage(user_id,action,credits,remaining) values(owner_id,usage_action,cost,remaining);
  end if;
  return remaining;
end $$;
revoke all on function public.capture_invite(),public.billing_summary(),public.reserve_checkout(uuid,text,text),
 public.apply_paddle_event(jsonb),public.spend_wallet(uuid,integer,text[],text) from public,anon,authenticated;
grant execute on function public.billing_summary() to authenticated;
grant execute on function public.reserve_checkout(uuid,text,text),public.apply_paddle_event(jsonb),
 public.spend_wallet(uuid,integer,text[],text) to service_role;
commit;
