-- LEONIDA player platform: Supabase PostgreSQL foundation
-- Apply with Supabase SQL Editor or Supabase CLI migrations.
-- This migration does NOT create OAuth providers; configure Google/Discord in Supabase Auth settings.

begin;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

create table if not exists private.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);
alter table private.admin_users enable row level security;
revoke all on private.admin_users from anon, authenticated;
grant all on private.admin_users to service_role;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.admin_users a
    where a.user_id = (select auth.uid())
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  display_name text not null default 'Player',
  bio text not null default '' check (char_length(bio) <= 240),
  avatar_path text,
  platform text not null default '' check (char_length(platform) <= 40),
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  constraint profiles_display_name_length check (char_length(display_name) between 1 and 40)
);
create unique index if not exists profiles_username_lower_uidx on public.profiles (lower(username));
create index if not exists profiles_public_username_idx on public.profiles (lower(username)) where is_public;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  v_name := left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Player'), 40);
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    'player_' || substr(replace(new.id::text, '-', ''), 1, 10),
    v_name
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute function public.handle_new_auth_user();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create table if not exists public.player_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  revision bigint not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now(),
  constraint player_progress_state_object check (jsonb_typeof(state) = 'object'),
  constraint player_progress_state_size check (pg_column_size(state) <= 262144)
);

-- Atomic optimistic-concurrency save. The caller must merge item-level conflicts locally
-- and retry using the returned revision; stale writes never overwrite newer progress.
create or replace function public.save_player_progress(
  p_state jsonb,
  p_expected_revision bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.player_progress%rowtype;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if p_state is null or jsonb_typeof(p_state) <> 'object'
     or pg_column_size(p_state) > 262144
     or p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'invalid_progress_payload' using errcode = '22023';
  end if;

  insert into public.player_progress as current_progress (user_id, state, revision, updated_at)
  select v_uid, p_state, 1, now()
  where p_expected_revision = 0
  on conflict (user_id) do update
    set state = excluded.state,
        revision = current_progress.revision + 1,
        updated_at = now()
    where current_progress.revision = p_expected_revision
  returning * into v_row;

  if found then
    return jsonb_build_object(
      'ok', true,
      'revision', v_row.revision,
      'state', v_row.state,
      'updated_at', v_row.updated_at
    );
  end if;

  select * into v_row
  from public.player_progress
  where user_id = v_uid;

  return jsonb_build_object(
    'ok', false,
    'revision', coalesce(v_row.revision, 0),
    'state', coalesce(v_row.state, '{}'::jsonb),
    'updated_at', v_row.updated_at
  );
end;
$$;
revoke all on function public.save_player_progress(jsonb, bigint) from public;
grant execute on function public.save_player_progress(jsonb, bigint) to authenticated;

create table if not exists public.achievement_catalog (
  id text primary key,
  title text not null,
  description text not null default '',
  category text not null default 'general',
  icon_path text,
  source_url text,
  created_at timestamptz not null default now(),
  constraint achievement_catalog_id_format check (id ~ '^[a-z0-9_-]{2,80}$')
);

create table if not exists public.player_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null references public.achievement_catalog(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  evidence jsonb not null default '{}'::jsonb,
  primary key (user_id, achievement_id),
  constraint player_achievements_evidence_object check (jsonb_typeof(evidence) = 'object')
);
create index if not exists player_achievements_user_date_idx
  on public.player_achievements(user_id, unlocked_at desc);

create table if not exists public.discoveries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 100),
  body text not null check (char_length(body) between 3 and 3000),
  image_path text,
  region text,
  location_label text,
  latitude double precision,
  longitude double precision,
  status text not null default 'pending'
    check (status in ('pending', 'published', 'hidden', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint discoveries_latitude_range check (latitude is null or latitude between -90 and 90),
  constraint discoveries_longitude_range check (longitude is null or longitude between -180 and 180),
  constraint discoveries_coordinates_pair check ((latitude is null) = (longitude is null)),
  constraint discoveries_image_owner_path check (
    image_path is null or (
      split_part(image_path, '/', 1) = user_id::text
      and image_path !~ '(^/|\\.\\.|[?#])'
    )
  )
);
create index if not exists discoveries_public_feed_idx
  on public.discoveries(created_at desc) where status = 'published';
create index if not exists discoveries_user_feed_idx
  on public.discoveries(user_id, created_at desc);
drop trigger if exists discoveries_set_updated_at on public.discoveries;
create trigger discoveries_set_updated_at
before update on public.discoveries
for each row execute function public.set_updated_at();

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  discovery_id uuid not null references public.discoveries(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1200),
  status text not null default 'visible' check (status in ('visible', 'hidden', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists comments_discovery_feed_idx
  on public.comments(discovery_id, created_at) where status = 'visible';
drop trigger if exists comments_set_updated_at on public.comments;
create trigger comments_set_updated_at
before update on public.comments
for each row execute function public.set_updated_at();

create table if not exists public.likes (
  user_id uuid not null references auth.users(id) on delete cascade,
  discovery_id uuid not null references public.discoveries(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, discovery_id)
);
create index if not exists likes_discovery_idx on public.likes(discovery_id);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  discovery_id uuid not null references public.discoveries(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  unique (discovery_id, reporter_id)
);
create index if not exists reports_queue_idx on public.reports(status, created_at desc);

-- Immutable rate-limit ledger: deleting a post/comment cannot reset a player's quota.
create table if not exists private.player_write_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (event_type in ('discoveries', 'reports', 'comments')),
  created_at timestamptz not null default now()
);
create index if not exists player_write_events_lookup_idx
  on private.player_write_events(user_id, event_type, created_at desc);
alter table private.player_write_events enable row level security;
revoke all on private.player_write_events from public, anon, authenticated;
grant all on private.player_write_events to service_role;

-- Database-side daily limits; advisory locks prevent concurrent requests bypassing the count.
create or replace function private.enforce_player_write_limits()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_limit integer;
  v_count integer;
  v_uid uuid;
begin
  if tg_table_name = 'discoveries' then
    v_uid := new.user_id;
    v_limit := 5;
    perform pg_advisory_xact_lock(hashtextextended(v_uid::text || ':discoveries', 0));
    delete from private.player_write_events
      where user_id = v_uid and created_at <= now() - interval '30 days';
    select count(*) into v_count from private.player_write_events
      where user_id = v_uid and event_type = 'discoveries' and created_at > now() - interval '24 hours';
  elsif tg_table_name = 'reports' then
    v_uid := new.reporter_id;
    v_limit := 10;
    perform pg_advisory_xact_lock(hashtextextended(v_uid::text || ':reports', 0));
    delete from private.player_write_events
      where user_id = v_uid and created_at <= now() - interval '30 days';
    select count(*) into v_count from private.player_write_events
      where user_id = v_uid and event_type = 'reports' and created_at > now() - interval '24 hours';
  elsif tg_table_name = 'comments' then
    v_uid := new.user_id;
    v_limit := 30;
    perform pg_advisory_xact_lock(hashtextextended(v_uid::text || ':comments', 0));
    delete from private.player_write_events
      where user_id = v_uid and created_at <= now() - interval '30 days';
    select count(*) into v_count from private.player_write_events
      where user_id = v_uid and event_type = 'comments' and created_at > now() - interval '24 hours';
  else
    return new;
  end if;
  if v_count >= v_limit then
    raise exception 'daily_write_limit_reached' using errcode = 'P0001';
  end if;
  insert into private.player_write_events (user_id, event_type)
  values (v_uid, tg_table_name);
  return new;
end;
$$;
revoke all on function private.enforce_player_write_limits() from public, anon, authenticated;

drop trigger if exists discoveries_daily_limit on public.discoveries;
create trigger discoveries_daily_limit before insert on public.discoveries
for each row execute function private.enforce_player_write_limits();
drop trigger if exists reports_daily_limit on public.reports;
create trigger reports_daily_limit before insert on public.reports
for each row execute function private.enforce_player_write_limits();
drop trigger if exists comments_daily_limit on public.comments;
create trigger comments_daily_limit before insert on public.comments
for each row execute function private.enforce_player_write_limits();

-- RLS is enabled on every user-facing table.
alter table public.profiles enable row level security;
alter table public.player_progress enable row level security;
alter table public.achievement_catalog enable row level security;
alter table public.player_achievements enable row level security;
alter table public.discoveries enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.reports enable row level security;

-- Profiles: public profile fields are readable only when the player opts into a public profile.
drop policy if exists profiles_read_public_or_self on public.profiles;
create policy profiles_read_public_or_self on public.profiles
for select to anon, authenticated
using (is_public or id = (select auth.uid()) or (select private.is_admin()));
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Progress is private. Writes go only through the revision-checked RPC.
drop policy if exists progress_read_self on public.player_progress;
create policy progress_read_self on public.player_progress
for select to authenticated
using (user_id = (select auth.uid()));
drop policy if exists achievements_catalog_read on public.achievement_catalog;
create policy achievements_catalog_read on public.achievement_catalog
for select to anon, authenticated using (true);
drop policy if exists player_achievements_read on public.player_achievements;
create policy player_achievements_read on public.player_achievements
for select to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1 from public.profiles p
    where p.id = player_achievements.user_id and p.is_public
  )
  or (select private.is_admin())
);

-- Discoveries: everyone can see published posts; owners can see their own pending posts.
drop policy if exists discoveries_read_public_owner_admin on public.discoveries;
create policy discoveries_read_public_owner_admin on public.discoveries
for select to anon, authenticated
using (
  status = 'published'
  or user_id = (select auth.uid())
  or (select private.is_admin())
);
drop policy if exists discoveries_insert_pending_self on public.discoveries;
create policy discoveries_insert_pending_self on public.discoveries
for insert to authenticated
with check (user_id = (select auth.uid()) and status = 'pending');
drop policy if exists discoveries_update_pending_self on public.discoveries;
create policy discoveries_update_pending_self on public.discoveries
for update to authenticated
using (user_id = (select auth.uid()) and status = 'pending')
with check (user_id = (select auth.uid()) and status = 'pending');
drop policy if exists discoveries_delete_self_or_admin on public.discoveries;
create policy discoveries_delete_self_or_admin on public.discoveries
for delete to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));
drop policy if exists discoveries_admin_manage on public.discoveries;
create policy discoveries_admin_manage on public.discoveries
for all to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

-- Comments: public comments only under published discoveries; owners may edit their visible comments.
drop policy if exists comments_read_visible on public.comments;
create policy comments_read_visible on public.comments
for select to anon, authenticated
using (
  (status = 'visible' and exists (
    select 1 from public.discoveries d
    where d.id = comments.discovery_id and d.status = 'published'
  ))
  or user_id = (select auth.uid())
  or (select private.is_admin())
);
drop policy if exists comments_insert_self on public.comments;
create policy comments_insert_self on public.comments
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'visible'
  and exists (
    select 1 from public.discoveries d
    where d.id = comments.discovery_id and d.status = 'published'
  )
);
drop policy if exists comments_update_self on public.comments;
create policy comments_update_self on public.comments
for update to authenticated
using (user_id = (select auth.uid()) and status = 'visible')
with check (
  user_id = (select auth.uid())
  and status = 'visible'
  and exists (
    select 1 from public.discoveries d
    where d.id = comments.discovery_id and d.status = 'published'
  )
);
drop policy if exists comments_delete_self_or_admin on public.comments;
create policy comments_delete_self_or_admin on public.comments
for delete to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));
drop policy if exists comments_admin_manage on public.comments;
create policy comments_admin_manage on public.comments
for all to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

-- Likes: only authenticated users can like a published discovery, and only remove their own like.
drop policy if exists likes_read_public on public.likes;
create policy likes_read_public on public.likes
for select to anon, authenticated
using (exists (
  select 1 from public.discoveries d
  where d.id = likes.discovery_id and d.status = 'published'
));
drop policy if exists likes_insert_self on public.likes;
create policy likes_insert_self on public.likes
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.discoveries d
    where d.id = likes.discovery_id and d.status = 'published'
  )
);
drop policy if exists likes_delete_self_or_admin on public.likes;
create policy likes_delete_self_or_admin on public.likes
for delete to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Reports are private to the reporter and moderators.
drop policy if exists reports_read_reporter_admin on public.reports;
create policy reports_read_reporter_admin on public.reports
for select to authenticated
using (reporter_id = (select auth.uid()) or (select private.is_admin()));
drop policy if exists reports_insert_self on public.reports;
create policy reports_insert_self on public.reports
for insert to authenticated
with check (
  reporter_id = (select auth.uid())
  and status = 'open'
  and reviewed_at is null
  and reviewed_by is null
  and exists (
    select 1 from public.discoveries d
    where d.id = reports.discovery_id and d.status = 'published'
  )
);
drop policy if exists reports_admin_update on public.reports;
create policy reports_admin_update on public.reports
for update to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));
drop policy if exists reports_admin_delete on public.reports;
create policy reports_admin_delete on public.reports
for delete to authenticated
using ((select private.is_admin()));

-- Explicit least-privilege grants: clients cannot rewrite IDs, owners, moderation
-- state, timestamps, or revision metadata even when an RLS policy matches.
revoke all on public.profiles, public.player_progress, public.achievement_catalog,
  public.player_achievements, public.discoveries, public.comments, public.likes,
  public.reports from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (username, display_name, bio, avatar_path, platform, is_public) on public.profiles to authenticated;
grant select on public.player_progress to authenticated;
grant select on public.achievement_catalog to anon, authenticated;
grant select on public.player_achievements to authenticated;
grant select on public.discoveries to anon, authenticated;
grant insert (user_id, title, body, image_path, region, location_label, latitude, longitude, status)
  on public.discoveries to authenticated;
grant update (title, body, image_path, region, location_label, latitude, longitude)
  on public.discoveries to authenticated;
grant delete on public.discoveries to authenticated;
grant select on public.comments to anon, authenticated;
grant insert (discovery_id, user_id, body, status) on public.comments to authenticated;
grant update (body) on public.comments to authenticated;
grant delete on public.comments to authenticated;
grant select on public.likes to anon, authenticated;
grant insert (user_id, discovery_id) on public.likes to authenticated;
grant delete on public.likes to authenticated;
grant select on public.reports to authenticated;
grant insert (discovery_id, reporter_id, reason) on public.reports to authenticated;
grant update (status, reviewed_at, reviewed_by) on public.reports to authenticated;
grant delete on public.reports to authenticated;
grant all on public.achievement_catalog, public.player_achievements to service_role;

-- Public read, authenticated owner-folder upload; bucket enforces file size and MIME type.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('discovery-media', 'discovery-media', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists discovery_media_public_read on storage.objects;
create policy discovery_media_public_read on storage.objects
for select to anon, authenticated
using (bucket_id = 'discovery-media');
drop policy if exists discovery_media_owner_insert on storage.objects;
create policy discovery_media_owner_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'discovery-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
drop policy if exists discovery_media_owner_update on storage.objects;
create policy discovery_media_owner_update on storage.objects
for update to authenticated
using (
  bucket_id = 'discovery-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'discovery-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
drop policy if exists discovery_media_owner_delete on storage.objects;
create policy discovery_media_owner_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'discovery-media'
  and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_admin()))
);

commit;

-- After applying this migration, grant a moderator/admin explicitly from the SQL editor:
-- insert into private.admin_users (user_id) values ('AUTH_USER_UUID');
-- Configure Google and Discord OAuth providers in Supabase Auth settings.
-- Enable daily database backups/PITR in the Supabase project; verify retention and restore procedures.
