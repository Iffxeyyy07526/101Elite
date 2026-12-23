-- 101ELITE initial schema. Review and apply in Supabase SQL editor.
create extension if not exists pgcrypto;
create type public.member_status as enum ('pending','under_review','approved','rejected','active','expired','suspended');
create type public.signal_status as enum ('draft','published','active','tp_hit','sl_hit','breakeven','cancelled','expired');
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text, email text, role text not null default 'member' check(role in ('member','admin')),
 created_at timestamptz not null default now()
);
create table public.memberships (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 method text not null check(method in ('direct','kasper_ib')), status public.member_status not null default 'pending',
 starts_at timestamptz, expires_at timestamptz, created_at timestamptz not null default now()
);
create table public.verification_requests (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 trading_account text not null, registered_email text not null, deposit_usd numeric not null check(deposit_usd >= 200),
 proof_path text, status public.member_status not null default 'under_review',
 admin_notes text, reviewed_by uuid references auth.users(id), reviewed_at timestamptz,
 created_at timestamptz not null default now()
);
create table public.journal_trades (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 symbol text not null, side text not null check(side in ('BUY','SELL')), entry numeric not null, exit numeric,
 stop_loss numeric, take_profit numeric, lot_size numeric, risk_percent numeric, result numeric,
 notes text, screenshot_path text, traded_at timestamptz not null default now(), created_at timestamptz not null default now()
);
create table public.trading_signals (
 id uuid primary key default gen_random_uuid(), signal_code text unique not null,
 symbol text not null, side text not null check(side in ('BUY','SELL')), entry text not null,
 stop_loss text not null, take_profit text not null, risk_text text not null,
 explanation text, status public.signal_status not null default 'draft',
 created_by uuid references auth.users(id), published_at timestamptz, expires_at timestamptz,
 created_at timestamptz not null default now()
);
create table public.signal_audit (
 id uuid primary key default gen_random_uuid(), signal_id uuid not null references public.trading_signals(id),
 actor_id uuid references auth.users(id), action text not null, before_state jsonb, after_state jsonb, created_at timestamptz not null default now()
);
create table public.admin_audit (
 id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users(id),
 action text not null, entity_type text not null, entity_id uuid, before_state jsonb, after_state jsonb, created_at timestamptz not null default now()
);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='admin');
$$;
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.verification_requests enable row level security;
alter table public.journal_trades enable row level security;
alter table public.trading_signals enable row level security;
alter table public.signal_audit enable row level security;
alter table public.admin_audit enable row level security;
create policy "profiles read self or admin" on public.profiles for select using(id=auth.uid() or public.is_admin());
create policy "profiles update self" on public.profiles for update using(id=auth.uid()) with check(id=auth.uid() and role='member');
create policy "membership own or admin" on public.memberships for select using(user_id=auth.uid() or public.is_admin());
create policy "verification own read" on public.verification_requests for select using(user_id=auth.uid() or public.is_admin());
create policy "verification own submit" on public.verification_requests for insert with check(user_id=auth.uid());
create policy "verification admin update" on public.verification_requests for update using(public.is_admin()) with check(public.is_admin());
create policy "journal own all" on public.journal_trades for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
create policy "signals published read" on public.trading_signals for select using(status in ('published','active','tp_hit','sl_hit','breakeven','cancelled','expired') or public.is_admin());
create policy "signals admin write" on public.trading_signals for all using(public.is_admin()) with check(public.is_admin());
create policy "signal audit admin read" on public.signal_audit for select using(public.is_admin());
create policy "admin audit admin read" on public.admin_audit for select using(public.is_admin());
-- Storage buckets: create private buckets named verification-proofs and journal-media.
-- Grant storage read/write only through policies scoped to auth.uid() folders and admin review.
-- Never expose the Supabase service-role key in VITE_ environment variables.

-- Production workflow policies and atomic admin review
create policy "profiles admin update" on public.profiles for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "memberships admin manage" on public.memberships for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "signal audit admin insert" on public.signal_audit for insert to authenticated with check(public.is_admin());
create policy "admin audit admin insert" on public.admin_audit for insert to authenticated with check(public.is_admin());
revoke execute on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;
create index if not exists journal_trades_user_traded_at_idx on public.journal_trades(user_id,traded_at desc);
create index if not exists verification_requests_status_created_idx on public.verification_requests(status,created_at desc);
create index if not exists payment_submissions_status_created_idx on public.payment_submissions(status,created_at desc);
create index if not exists memberships_user_status_idx on public.memberships(user_id,status);
create index if not exists trading_signals_status_created_idx on public.trading_signals(status,created_at desc);

create or replace function public.admin_review_membership_request(p_kind text,p_request_id uuid,p_approve boolean)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare v_user_id uuid; v_status public.member_status; v_method text;
begin
  if auth.uid() is null or not public.is_admin() then raise exception 'Administrator access required' using errcode = '42501'; end if;
  if p_kind = 'kasper' then
    update public.verification_requests set status = case when p_approve then 'approved'::public.member_status else 'rejected'::public.member_status end, reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_request_id returning user_id,status into v_user_id,v_status; v_method := 'kasper_ib';
  elsif p_kind = 'payment' then
    update public.payment_submissions set status = case when p_approve then 'approved'::public.member_status else 'rejected'::public.member_status end, reviewed_by = auth.uid(), reviewed_at = now()
    where id = p_request_id returning user_id,status into v_user_id,v_status; v_method := 'direct';
  else raise exception 'Invalid request kind'; end if;
  if v_user_id is null then raise exception 'Request not found'; end if;
  if p_approve then insert into public.memberships(user_id,method,status,starts_at,expires_at) values(v_user_id,v_method,'active',now(),case when v_method='direct' then now()+interval '30 days' else null end); end if;
  insert into public.admin_audit(actor_id,action,entity_type,entity_id,after_state) values(auth.uid(),p_kind || '_' || v_status::text,case when p_kind='kasper' then 'verification_request' else 'payment_submission' end,p_request_id,jsonb_build_object('status',v_status));
  return jsonb_build_object('user_id',v_user_id,'status',v_status);
end; $$;
revoke all on function public.admin_review_membership_request(text,uuid,boolean) from public,anon;
grant execute on function public.admin_review_membership_request(text,uuid,boolean) to authenticated;
