-- 101 CLUB core schema. PROPOSED MIGRATION — not applied to any Supabase project.
-- Apply only after target project, backup, auth settings and migration review are confirmed.
begin;

create table if not exists public.club_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'member' check (role in ('member','editor','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.club_is_admin()
returns boolean language sql stable security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1 from public.club_profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.club_set_updated_at()
returns trigger language plpgsql
set search_path = pg_catalog, public
as $$ begin new.updated_at = now(); return new; end; $$;

create or replace function public.club_create_profile()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.club_profiles(id, display_name)
  values (new.id, nullif(new.raw_user_meta_data->>'display_name',''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists club_auth_user_created on auth.users;
create trigger club_auth_user_created after insert on auth.users
for each row execute function public.club_create_profile();

create table if not exists public.club_memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tier text not null check (tier in ('free','vip','elite')),
  status text not null default 'pending' check (status in ('pending','active','expired','suspended','cancelled')),
  starts_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_at is null or starts_at is null or expires_at > starts_at)
);

create table if not exists public.club_membership_events (
  id uuid primary key default gen_random_uuid(),
  membership_id uuid not null references public.club_memberships(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  actor_id uuid references auth.users(id),
  event_type text not null,
  before_state jsonb,
  after_state jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.club_signals (
  id uuid primary key default gen_random_uuid(),
  signal_code text not null unique,
  instrument text not null,
  direction text not null check (direction in ('long','short')),
  timeframe text not null,
  entry_zone jsonb not null,
  invalidation_price numeric,
  targets jsonb not null default '[]'::jsonb check (jsonb_typeof(targets)='array'),
  risk_context text not null,
  thesis text not null,
  status text not null default 'draft' check (status in ('draft','published','active','tp_hit','sl_hit','breakeven','closed','cancelled')),
  author_id uuid references auth.users(id),
  published_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.club_signal_events (
  id uuid primary key default gen_random_uuid(),
  signal_id uuid not null references public.club_signals(id) on delete restrict,
  actor_id uuid references auth.users(id),
  event_type text not null,
  before_state jsonb,
  after_state jsonb,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.club_education_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  body_md text not null,
  category text not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  author_id uuid references auth.users(id),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.club_market_updates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  source_name text not null,
  source_url text not null,
  source_published_at timestamptz,
  retrieved_at timestamptz not null default now(),
  timezone text not null default 'UTC',
  freshness text not null check (freshness in ('live','delayed','cached','unavailable')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.club_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body_md text not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  author_id uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.club_support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (char_length(subject) between 5 and 160),
  message text not null check (char_length(message) between 10 and 10000),
  status text not null default 'open' check (status in ('open','in_progress','resolved','closed')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.club_analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  event_name text not null,
  properties jsonb not null default '{}'::jsonb check (jsonb_typeof(properties)='object'),
  occurred_at timestamptz not null default now()
);

create table if not exists public.club_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before_state jsonb,
  after_state jsonb,
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['club_profiles','club_memberships','club_membership_events','club_signals','club_signal_events','club_education_articles','club_market_updates','club_announcements','club_support_tickets','club_analytics_events','club_audit_log']
  loop execute format('alter table public.%I enable row level security', t); end loop;
end $$;

drop trigger if exists club_profiles_updated_at on public.club_profiles;
create trigger club_profiles_updated_at before update on public.club_profiles for each row execute function public.club_set_updated_at();
drop trigger if exists club_memberships_updated_at on public.club_memberships;
create trigger club_memberships_updated_at before update on public.club_memberships for each row execute function public.club_set_updated_at();
drop trigger if exists club_signals_updated_at on public.club_signals;
create trigger club_signals_updated_at before update on public.club_signals for each row execute function public.club_set_updated_at();
drop trigger if exists club_education_updated_at on public.club_education_articles;
create trigger club_education_updated_at before update on public.club_education_articles for each row execute function public.club_set_updated_at();
drop trigger if exists club_support_updated_at on public.club_support_tickets;
create trigger club_support_updated_at before update on public.club_support_tickets for each row execute function public.club_set_updated_at();

create policy club_profiles_read_self_admin on public.club_profiles for select to authenticated using (id=auth.uid() or public.club_is_admin());
create policy club_profiles_admin_update on public.club_profiles for update to authenticated using (public.club_is_admin()) with check (public.club_is_admin());
create policy club_memberships_read_self_admin on public.club_memberships for select to authenticated using (user_id=auth.uid() or public.club_is_admin());
create policy club_memberships_admin_manage on public.club_memberships for all to authenticated using (public.club_is_admin()) with check (public.club_is_admin());

create policy club_membership_events_read_self_admin on public.club_membership_events for select to authenticated using (user_id=auth.uid() or public.club_is_admin());

create policy club_signals_read_published on public.club_signals for select to authenticated using (status <> 'draft' or public.club_is_admin());
create policy club_signals_admin_manage on public.club_signals for all to authenticated using (public.club_is_admin()) with check (public.club_is_admin());
create policy club_signal_events_read_published on public.club_signal_events for select to authenticated using (
  public.club_is_admin() or exists(select 1 from public.club_signals s where s.id=signal_id and s.status <> 'draft')
);
create policy club_signal_events_admin_insert on public.club_signal_events for insert to authenticated with check (public.club_is_admin());

create policy club_education_public_read on public.club_education_articles for select to anon, authenticated using (status='published' or (auth.uid() is not null and public.club_is_admin()));
create policy club_education_admin_manage on public.club_education_articles for all to authenticated using (public.club_is_admin()) with check (public.club_is_admin());
create policy club_market_public_read on public.club_market_updates for select to anon, authenticated using (status='published' or (auth.uid() is not null and public.club_is_admin()));
create policy club_market_admin_manage on public.club_market_updates for all to authenticated using (public.club_is_admin()) with check (public.club_is_admin());
create policy club_announcements_public_read on public.club_announcements for select to anon, authenticated using (status='published' or (auth.uid() is not null and public.club_is_admin()));
create policy club_announcements_admin_manage on public.club_announcements for all to authenticated using (public.club_is_admin()) with check (public.club_is_admin());

create policy club_support_own_read on public.club_support_tickets for select to authenticated using (user_id=auth.uid() or public.club_is_admin());
create policy club_support_own_create on public.club_support_tickets for insert to authenticated with check (user_id=auth.uid());
create policy club_support_admin_update on public.club_support_tickets for update to authenticated using (public.club_is_admin()) with check (public.club_is_admin());

create policy club_analytics_own_insert on public.club_analytics_events for insert to authenticated with check (user_id=auth.uid());
create policy club_analytics_admin_read on public.club_analytics_events for select to authenticated using (public.club_is_admin());
create policy club_audit_admin_read on public.club_audit_log for select to authenticated using (public.club_is_admin());
create policy club_audit_admin_insert on public.club_audit_log for insert to authenticated with check (public.club_is_admin());


-- Published signal facts are immutable. Corrections must be a new event/revision,
-- never a silent edit to the published setup.
create or replace function public.club_record_membership_event()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.club_membership_events(membership_id, user_id, actor_id, event_type, after_state)
    values (new.id, new.user_id, auth.uid(), 'created', to_jsonb(new));
    return new;
  end if;

  insert into public.club_membership_events(membership_id, user_id, actor_id, event_type, before_state, after_state)
  values (
    new.id,
    new.user_id,
    auth.uid(),
    case when old.status is distinct from new.status then 'status_changed' else 'updated' end,
    to_jsonb(old),
    to_jsonb(new)
  );
  return new;
end;
$$;

drop trigger if exists club_memberships_audit_events on public.club_memberships;
create trigger club_memberships_audit_events after insert or update on public.club_memberships
for each row execute function public.club_record_membership_event();

create or replace function public.club_guard_published_signal()
returns trigger language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if old.status <> 'draft' and new.status = 'draft' then
    raise exception 'Published signals cannot be returned to draft';
  end if;

  if old.status = 'draft' and new.status not in ('draft','published','cancelled') then
    raise exception 'Invalid transition from draft';
  elsif old.status = 'published' and new.status not in ('published','active','cancelled') then
    raise exception 'Invalid transition from published';
  elsif old.status = 'active' and new.status not in ('active','tp_hit','sl_hit','breakeven','closed','cancelled') then
    raise exception 'Invalid transition from active';
  elsif old.status in ('tp_hit','sl_hit','breakeven','closed','cancelled') and new.status is distinct from old.status then
    raise exception 'Terminal signal status cannot be changed';
  end if;

  if old.status <> 'draft' and (
    new.signal_code is distinct from old.signal_code or
    new.instrument is distinct from old.instrument or
    new.direction is distinct from old.direction or
    new.timeframe is distinct from old.timeframe or
    new.entry_zone is distinct from old.entry_zone or
    new.invalidation_price is distinct from old.invalidation_price or
    new.targets is distinct from old.targets or
    new.risk_context is distinct from old.risk_context or
    new.thesis is distinct from old.thesis or
    new.author_id is distinct from old.author_id or
    new.published_at is distinct from old.published_at
  ) then
    raise exception 'Published signal content is immutable; create a correction event instead';
  end if;
  return new;
end;
$$;

create or replace function public.club_record_signal_event()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.club_signal_events(signal_id, actor_id, event_type, after_state)
    values (new.id, auth.uid(), 'created', to_jsonb(new));
    return new;
  end if;

  insert into public.club_signal_events(signal_id, actor_id, event_type, before_state, after_state)
  values (
    new.id,
    auth.uid(),
    case when old.status is distinct from new.status then 'status_changed' else 'draft_updated' end,
    to_jsonb(old),
    to_jsonb(new)
  );
  return new;
end;
$$;

drop trigger if exists club_signals_guard_immutable on public.club_signals;
create trigger club_signals_guard_immutable before update on public.club_signals
for each row execute function public.club_guard_published_signal();

drop trigger if exists club_signals_audit_events on public.club_signals;
create trigger club_signals_audit_events after insert or update on public.club_signals
for each row execute function public.club_record_signal_event();

revoke execute on function public.club_is_admin() from public, anon;
grant execute on function public.club_is_admin() to authenticated;

create index if not exists club_memberships_user_status_idx on public.club_memberships(user_id,status);
create index if not exists club_membership_events_user_created_idx on public.club_membership_events(user_id,created_at desc);
create index if not exists club_signals_status_created_idx on public.club_signals(status,created_at desc);
create index if not exists club_signal_events_signal_created_idx on public.club_signal_events(signal_id,created_at);
create index if not exists club_education_status_category_idx on public.club_education_articles(status,category);
create index if not exists club_market_status_time_idx on public.club_market_updates(status,source_published_at desc);
create index if not exists club_support_user_created_idx on public.club_support_tickets(user_id,created_at desc);
create index if not exists club_analytics_name_time_idx on public.club_analytics_events(event_name,occurred_at desc);

grant select on public.club_education_articles, public.club_market_updates, public.club_announcements to anon, authenticated;
-- Authenticated users receive table privileges, while the RLS policies above
-- restrict write operations to admins and own-record scopes.
grant insert, update on public.club_memberships to authenticated;
grant insert, update on public.club_education_articles to authenticated;
grant insert, update on public.club_market_updates to authenticated;
grant insert, update on public.club_announcements to authenticated;
grant select, update on public.club_profiles to authenticated;
grant select on public.club_memberships, public.club_membership_events, public.club_signals, public.club_signal_events to authenticated;
grant insert, update on public.club_signals to authenticated;
grant insert on public.club_signal_events to authenticated;
grant insert, select on public.club_support_tickets to authenticated;
grant update on public.club_support_tickets to authenticated;
grant insert, select on public.club_analytics_events to authenticated;
grant select, insert on public.club_audit_log to authenticated;

commit;
