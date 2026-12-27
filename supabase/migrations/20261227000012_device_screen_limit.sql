-- Ilmora 0012: a child's daily screen-time limit (set by the parent, saved as user_kv "screen:<child id>")
-- reaches that child's connected devices. Devices may READ it; only the signed-in parent can change it.
-- Additive: device_kv_get gains one read-only key kind; writes are unchanged (device_kv_set still refuses it).
create or replace function public.device_kv_get(p_token text, p_key text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.child_devices := public.dev_device(p_token);
begin
  if not (public.dev_kv_child(v, p_key)
          or (p_key ~ '^screen:[0-9a-f-]{36}$' and public.dev_child_ok(v, split_part(p_key, ':', 2)::uuid))) then
    raise exception 'key_not_allowed' using errcode = '42501';
  end if;
  return (select value from public.user_kv where user_id = v.parent_id and key = p_key);
end $$;
revoke all on function public.device_kv_get(text, text) from public;
grant execute on function public.device_kv_get(text, text) to anon, authenticated;
