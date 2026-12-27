-- Ilmora 0013 (additive):
-- 1. Screen time from every device in the parent's report. Each device saves its own daily usage
--    (seconds per day) as user_kv "screen-use:<child id>:<device>". A connected child device may write
--    only its own key (<device> = its device id); reading other devices' usage stays parent-only.
-- 2. admin_stats(): totals for the owner (families, children, activity per day, devices) — counts only,
--    no names, e-mails or answers. Admins only.

create or replace function public.device_kv_set(p_token text, p_key text, p_value jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v public.child_devices := public.dev_device(p_token);
begin
  if not (public.dev_kv_child(v, p_key)
          or (p_key ~ '^screen-use:[0-9a-f-]{36}:[0-9a-f-]{36}$'
              and split_part(p_key, ':', 3) = v.id::text
              and public.dev_child_ok(v, split_part(p_key, ':', 2)::uuid))) then
    raise exception 'key_not_allowed' using errcode = '42501';
  end if;
  if p_value is null then
    delete from public.user_kv where user_id = v.parent_id and key = p_key;
  else
    if pg_column_size(p_value) > 20000 then raise exception 'Data terlalu besar'; end if;
    insert into public.user_kv (user_id, key, value, updated_at) values (v.parent_id, p_key, p_value, now())
    on conflict (user_id, key) do update set value = excluded.value, updated_at = now();
  end if;
end $$;
revoke all on function public.device_kv_set(text, text, jsonb) from public;
grant execute on function public.device_kv_set(text, text, jsonb) to anon, authenticated;

create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admin_only' using errcode = '42501'; end if;
  return jsonb_build_object(
    'families', (select count(*) from auth.users),
    'children', (select count(*) from public.children),
    'devices', (select count(*) from public.child_devices),
    'attempts_total', (select count(*) from public.learning_attempts),
    'active_families_7d', (select count(distinct parent_id) from public.learning_attempts where created_at > now() - interval '7 days'),
    'active_children_7d', (select count(distinct child_id) from public.learning_attempts where created_at > now() - interval '7 days'),
    'new_families_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'daily', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'attempts', n, 'children', k) order by d) from (
        select (created_at at time zone 'Asia/Kuala_Lumpur')::date d, count(*) n, count(distinct child_id) k
          from public.learning_attempts where created_at > now() - interval '14 days' group by 1) x), '[]'::jsonb),
    'categories', coalesce((select jsonb_object_agg(category, n) from (
        select category, count(*) n from public.learning_attempts where created_at > now() - interval '30 days' group by 1) y), '{}'::jsonb));
end $$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
