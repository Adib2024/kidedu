-- Ilmora 0011: child devices. Children use the app on their own phone/tablet without the parent's e-mail
-- and password, in two ways:
--   A. Kod Keluarga — the parent makes a 6-character code (valid 10 minutes, single use); a device that enters
--      it stays connected (all children of the family) until the parent disconnects it.
--   B. Nama keluarga + PIN — the parent sets a family name and a 4-digit PIN per child; the child signs in on
--      any device and that device sees only that child. 5 wrong PINs lock the family's PIN sign-in for 15 min.
-- A connected device holds a random token (only its SHA-256 is stored). Devices never get a Supabase session:
-- every read/write goes through the security-definer functions below, which check the token on each call and
-- only touch that family's child data (never the parent's planner, journals or account).
-- Additive and idempotent: new tables + functions only; no existing table or function changes.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------- tables (no direct API access: RPC only)
create table if not exists public.family_logins (
  parent_id     uuid primary key references auth.users(id) on delete cascade,
  family_name   text not null unique check (family_name ~ '^[a-z0-9][a-z0-9-]{2,29}$'),
  failed_count  integer not null default 0,
  locked_until  timestamptz,
  updated_at    timestamptz not null default now()
);

create table if not exists public.child_pins (
  child_id    uuid primary key references public.children(id) on delete cascade,
  parent_id   uuid not null references auth.users(id) on delete cascade,
  pin_hash    text not null,
  updated_at  timestamptz not null default now()
);
create index if not exists child_pins_parent_idx on public.child_pins(parent_id);

create table if not exists public.device_link_codes (
  code_hash   text primary key,
  parent_id   uuid not null references auth.users(id) on delete cascade,
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);
create index if not exists device_link_codes_parent_idx on public.device_link_codes(parent_id);

create table if not exists public.child_devices (
  id            uuid primary key default gen_random_uuid(),
  parent_id     uuid not null references auth.users(id) on delete cascade,
  token_hash    text not null unique,
  label         text not null check (char_length(label) between 1 and 40),
  child_id      uuid references public.children(id) on delete cascade,   -- null = every child of the family
  method        text not null check (method in ('kod', 'pin')),
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now()
);
create index if not exists child_devices_parent_idx on public.child_devices(parent_id);

create table if not exists public.device_auth_failures (
  id      bigint generated always as identity primary key,
  source  text not null,
  at      timestamptz not null default now()
);
create index if not exists device_auth_failures_idx on public.device_auth_failures(source, at);

alter table public.family_logins        enable row level security;
alter table public.child_pins           enable row level security;
alter table public.device_link_codes    enable row level security;
alter table public.child_devices        enable row level security;
alter table public.device_auth_failures enable row level security;
revoke all on public.family_logins, public.child_pins, public.device_link_codes, public.child_devices,
  public.device_auth_failures from anon, authenticated;

-- ---------------------------------------------------------------- helpers (internal: not callable through the API)
create or replace function public.dev_hash(p text) returns text
language sql immutable set search_path = '' as $$
  select encode(extensions.digest(convert_to(p, 'UTF8'), 'sha256'), 'hex')
$$;

-- caller identity for rate limiting (first X-Forwarded-For hop when PostgREST passes request headers)
create or replace function public.dev_source() returns text
language plpgsql stable set search_path = '' as $$
declare h text := nullif(current_setting('request.headers', true), '');
begin
  if h is null then return 'unknown'; end if;
  return coalesce(nullif(trim(split_part(coalesce(h::json->>'x-forwarded-for', h::json->>'cf-connecting-ip', ''), ',', 1)), ''), 'unknown');
exception when others then return 'unknown';
end $$;

-- true when this source (or everyone together) failed too often in the last 10 minutes
create or replace function public.dev_throttled() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.device_auth_failures where source = public.dev_source() and at > now() - interval '10 minutes') >= 10
      or (select count(*) from public.device_auth_failures where at > now() - interval '10 minutes') >= 500
$$;

create or replace function public.dev_fail() returns void
language sql security definer set search_path = '' as $$
  delete from public.device_auth_failures where at < now() - interval '1 day';
  insert into public.device_auth_failures (source) values (public.dev_source());
$$;

create or replace function public.dev_new_token(p_parent uuid, p_label text, p_child uuid, p_method text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
  v_id uuid;
begin
  -- at most 20 connected devices per family: the oldest unused one makes room
  delete from public.child_devices where id in (
    select id from public.child_devices where parent_id = p_parent order by last_seen_at desc offset 19);
  insert into public.child_devices (parent_id, token_hash, label, child_id, method)
  values (p_parent, public.dev_hash(v_token), left(coalesce(nullif(trim(p_label), ''), 'Peranti anak'), 40), p_child, p_method)
  returning id into v_id;
  return jsonb_build_object('ok', true, 'token', v_token, 'device_id', v_id, 'child_id', p_child);
end $$;

-- resolve a device token (raises when unknown/disconnected); keeps last_seen roughly current
create or replace function public.dev_device(p_token text) returns public.child_devices
language plpgsql security definer set search_path = '' as $$
declare v public.child_devices;
begin
  if p_token is null or char_length(p_token) <> 64 then raise exception 'device_revoked' using errcode = '28000'; end if;
  select * into v from public.child_devices where token_hash = public.dev_hash(p_token);
  if v.id is null then raise exception 'device_revoked' using errcode = '28000'; end if;
  if v.last_seen_at < now() - interval '1 hour' then
    update public.child_devices set last_seen_at = now() where id = v.id;
  end if;
  return v;
end $$;

-- the device may use this child (belongs to the family, and to the device's own child when it has one)
create or replace function public.dev_child_ok(v public.child_devices, p_child uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.children c where c.id = p_child and c.parent_id = v.parent_id)
     and (v.child_id is null or v.child_id = p_child)
$$;

revoke all on function public.dev_hash(text), public.dev_source(), public.dev_throttled(), public.dev_fail(),
  public.dev_new_token(uuid, text, uuid, text), public.dev_device(text), public.dev_child_ok(public.child_devices, uuid)
  from public, anon, authenticated;

-- ---------------------------------------------------------------- parent side (signed-in parent)
create or replace function public.create_link_code() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   -- no 0/O, 1/I/L
  v_code text;
  v_bytes bytea;
  v_exp timestamptz := now() + interval '10 minutes';
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not exists (select 1 from public.children where parent_id = v_uid) then raise exception 'no_children' using errcode = '22023'; end if;
  delete from public.device_link_codes where expires_at < now();
  if (select count(*) from public.device_link_codes where parent_id = v_uid) >= 5 then
    raise exception 'too_many_codes' using errcode = '22023';
  end if;
  loop
    v_bytes := extensions.gen_random_bytes(6);
    v_code := '';
    for i in 0..5 loop v_code := v_code || substr(v_abc, 1 + (get_byte(v_bytes, i) % 31), 1); end loop;
    exit when not exists (select 1 from public.device_link_codes where code_hash = public.dev_hash(v_code));
  end loop;
  insert into public.device_link_codes (code_hash, parent_id, expires_at) values (public.dev_hash(v_code), v_uid, v_exp);
  return jsonb_build_object('code', v_code, 'expires_at', v_exp);
end $$;

create or replace function public.get_family_login() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'family_name', (select family_name from public.family_logins where parent_id = auth.uid()),
    'pins', coalesce((select jsonb_agg(child_id) from public.child_pins where parent_id = auth.uid()), '[]'::jsonb))
$$;

create or replace function public.set_family_name(p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_name text := lower(trim(p_name));
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if v_name is null or v_name = '' then
    delete from public.family_logins where parent_id = v_uid;
    return jsonb_build_object('family_name', null);
  end if;
  if v_name !~ '^[a-z0-9][a-z0-9-]{2,29}$' then raise exception 'invalid_family_name' using errcode = '22023'; end if;
  if exists (select 1 from public.family_logins where family_name = v_name and parent_id <> v_uid) then
    raise exception 'family_name_taken' using errcode = '23505';
  end if;
  insert into public.family_logins (parent_id, family_name) values (v_uid, v_name)
  on conflict (parent_id) do update set family_name = excluded.family_name, updated_at = now();
  return jsonb_build_object('family_name', v_name);
end $$;

create or replace function public.set_child_pin(p_child uuid, p_pin text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not exists (select 1 from public.children where id = p_child and parent_id = v_uid) then
    raise exception 'child_not_found' using errcode = '42501';
  end if;
  if p_pin is null or p_pin = '' then
    delete from public.child_pins where child_id = p_child;
    delete from public.child_devices where child_id = p_child and method = 'pin';   -- old PIN sign-ins end too
    return;
  end if;
  if p_pin !~ '^[0-9]{4}$' or p_pin ~ '^(.)\1{3}$' or p_pin in ('1234', '4321', '0123', '9876', '1212', '2580') then
    raise exception 'weak_pin' using errcode = '22023';
  end if;
  -- siblings need different PINs: the PIN is what tells them apart at sign-in
  if exists (select 1 from public.child_pins where parent_id = v_uid and child_id <> p_child
              and pin_hash = extensions.crypt(p_pin, pin_hash)) then
    raise exception 'pin_in_use' using errcode = '23505';
  end if;
  insert into public.child_pins (child_id, parent_id, pin_hash) values (p_child, v_uid, extensions.crypt(p_pin, extensions.gen_salt('bf', 8)))
  on conflict (child_id) do update set pin_hash = excluded.pin_hash, updated_at = now();
end $$;

create or replace function public.list_child_devices() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'label', label, 'child_id', child_id, 'method', method,
    'created_at', created_at, 'last_seen_at', last_seen_at) order by created_at desc), '[]'::jsonb)
  from public.child_devices where parent_id = auth.uid()
$$;

create or replace function public.revoke_child_device(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  delete from public.child_devices where id = p_id and parent_id = auth.uid();
end $$;

revoke all on function public.create_link_code(), public.get_family_login(), public.set_family_name(text),
  public.set_child_pin(uuid, text), public.list_child_devices(), public.revoke_child_device(uuid) from public, anon;
grant execute on function public.create_link_code(), public.get_family_login(), public.set_family_name(text),
  public.set_child_pin(uuid, text), public.list_child_devices(), public.revoke_child_device(uuid) to authenticated;

-- ---------------------------------------------------------------- connecting a device (no account needed)
-- Failures return {ok:false} instead of raising, so the failure counters are kept.
create or replace function public.redeem_link_code(p_code text, p_label text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_row public.device_link_codes;
begin
  if public.dev_throttled() then return jsonb_build_object('ok', false, 'error', 'too_many'); end if;
  delete from public.device_link_codes where code_hash = public.dev_hash(v_code) and expires_at > now()
  returning * into v_row;                                  -- single use: the code is gone once redeemed
  if v_row.parent_id is null then
    perform public.dev_fail();
    return jsonb_build_object('ok', false, 'error', 'invalid_code');
  end if;
  return public.dev_new_token(v_row.parent_id, p_label, null, 'kod');
end $$;

create or replace function public.family_pin_login(p_family text, p_pin text, p_label text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_fam public.family_logins;
  v_child uuid;
begin
  if public.dev_throttled() then return jsonb_build_object('ok', false, 'error', 'too_many'); end if;
  select * into v_fam from public.family_logins where family_name = lower(trim(coalesce(p_family, ''))) for update;
  if v_fam.parent_id is null or coalesce(p_pin, '') !~ '^[0-9]{4}$' then
    perform public.dev_fail();
    return jsonb_build_object('ok', false, 'error', 'invalid_login');
  end if;
  if v_fam.locked_until > now() then
    return jsonb_build_object('ok', false, 'error', 'locked', 'retry_at', v_fam.locked_until);
  end if;
  select p.child_id into v_child from public.child_pins p
   where p.parent_id = v_fam.parent_id and p.pin_hash = extensions.crypt(p_pin, p.pin_hash) limit 1;
  if v_child is null then
    perform public.dev_fail();
    if v_fam.failed_count + 1 >= 5 then
      update public.family_logins set failed_count = 0, locked_until = now() + interval '15 minutes' where parent_id = v_fam.parent_id;
      return jsonb_build_object('ok', false, 'error', 'locked', 'retry_at', now() + interval '15 minutes');
    end if;
    update public.family_logins set failed_count = failed_count + 1 where parent_id = v_fam.parent_id;
    return jsonb_build_object('ok', false, 'error', 'invalid_login');
  end if;
  update public.family_logins set failed_count = 0, locked_until = null where parent_id = v_fam.parent_id;
  return public.dev_new_token(v_fam.parent_id, p_label, v_child, 'pin');
end $$;

revoke all on function public.redeem_link_code(text, text), public.family_pin_login(text, text, text) from public;
grant execute on function public.redeem_link_code(text, text), public.family_pin_login(text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------- using a connected device
create or replace function public.device_load(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.child_devices := public.dev_device(p_token);
begin
  return jsonb_build_object(
    'device', jsonb_build_object('id', v.id, 'label', v.label, 'child_id', v.child_id, 'method', v.method),
    'children', coalesce((select jsonb_agg(to_jsonb(c) - 'parent_id' order by c.created_at)
       from public.children c where c.parent_id = v.parent_id and (v.child_id is null or c.id = v.child_id)), '[]'::jsonb),
    'progress', coalesce((select jsonb_agg(to_jsonb(p) - 'parent_id')
       from public.progress p where p.parent_id = v.parent_id and (v.child_id is null or p.child_id = v.child_id)), '[]'::jsonb),
    'xp', coalesce((select jsonb_object_agg(s.child_id, s.xp) from public.child_stats s
       join public.children c on c.id = s.child_id
       where c.parent_id = v.parent_id and (v.child_id is null or c.id = v.child_id)), '{}'::jsonb));
end $$;

create or replace function public.device_record_attempt(
  p_token text, p_child uuid, p_activity text, p_score integer, p_total integer,
  p_answers jsonb default null, p_duration_ms integer default null
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.child_devices := public.dev_device(p_token);
begin
  if not public.dev_child_ok(v, p_child) then raise exception 'child_not_found' using errcode = '42501'; end if;
  return public.attempt_core(v.parent_id, p_child, p_activity, p_score, p_total, p_answers, p_duration_ms, true);
end $$;

create or replace function public.device_attempts(p_token text, p_child uuid, p_limit integer default 200) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.child_devices := public.dev_device(p_token);
begin
  if not public.dev_child_ok(v, p_child) then raise exception 'child_not_found' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(x) from (
    select activity_id, category, score, total, stars, xp, answers, duration_ms, created_at
      from public.learning_attempts where child_id = p_child
     order by created_at desc limit least(greatest(coalesce(p_limit, 200), 1), 500)) x), '[]'::jsonb);
end $$;

-- Only the child's own saved data: Ulang Kaji list, Kedai Pipi, drawings (keys "<kind>:<child id>").
create or replace function public.dev_kv_child(v public.child_devices, p_key text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare v_child uuid;
begin
  if p_key !~ '^(review|shop|gallery):[0-9a-f-]{36}$' then return false; end if;
  v_child := split_part(p_key, ':', 2)::uuid;
  return public.dev_child_ok(v, v_child);
end $$;
revoke all on function public.dev_kv_child(public.child_devices, text) from public, anon, authenticated;

create or replace function public.device_kv_get(p_token text, p_key text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.child_devices := public.dev_device(p_token);
begin
  if not public.dev_kv_child(v, p_key) then raise exception 'key_not_allowed' using errcode = '42501'; end if;
  return (select value from public.user_kv where user_id = v.parent_id and key = p_key);
end $$;

create or replace function public.device_kv_set(p_token text, p_key text, p_value jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.child_devices := public.dev_device(p_token);
begin
  if not public.dev_kv_child(v, p_key) then raise exception 'key_not_allowed' using errcode = '42501'; end if;
  if p_value is null then
    delete from public.user_kv where user_id = v.parent_id and key = p_key;
  else
    insert into public.user_kv (user_id, key, value, updated_at) values (v.parent_id, p_key, p_value, now())
    on conflict (user_id, key) do update set value = excluded.value, updated_at = now();
  end if;
end $$;

-- a child device can disconnect itself (e.g. before giving the tablet away)
create or replace function public.device_forget(p_token text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.child_devices where token_hash = public.dev_hash(coalesce(p_token, ''));
end $$;

revoke all on function public.device_load(text), public.device_record_attempt(text, uuid, text, integer, integer, jsonb, integer),
  public.device_attempts(text, uuid, integer), public.device_kv_get(text, text), public.device_kv_set(text, text, jsonb),
  public.device_forget(text) from public;
grant execute on function public.device_load(text), public.device_record_attempt(text, uuid, text, integer, integer, jsonb, integer),
  public.device_attempts(text, uuid, integer), public.device_kv_get(text, text), public.device_kv_set(text, text, jsonb),
  public.device_forget(text) to anon, authenticated;
