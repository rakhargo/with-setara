begin;

-- Expose a boolean for the calling account. Membership stays in the private schema.
create function public.is_setara_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$ select private.is_admin(); $$;

revoke all on function public.is_setara_admin() from public, anon, authenticated;
grant execute on function public.is_setara_admin() to authenticated;

commit;
