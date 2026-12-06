begin;

create function private.normalize_job_source(source text)
returns text
language sql immutable strict
set search_path = ''
as $$
  with parts as (
    select regexp_match(split_part(source, '#', 1), '^(https://[^/?]+)([^?]*)(.*)$') as m
  )
  select regexp_replace(lower(m[1]), ':443$', '') || rtrim(m[2], '/') || coalesce(nullif(m[3], '?'), '')
  from parts;
$$;

revoke all on function private.normalize_job_source(text) from public, anon;
grant execute on function private.normalize_job_source(text) to authenticated;

alter table public.jobs
  add column source_url_key text generated always as (private.normalize_job_source(source_url)) stored not null,
  add constraint jobs_normalized_source_unique unique (source_url_key),
  drop constraint jobs_source_url_key;

create function public.existing_job_source_keys(keys text[])
returns table (source_url_key text)
language sql stable security invoker
set search_path = ''
as $$
  select j.source_url_key from public.jobs j
  where (select private.is_admin()) and j.source_url_key = any(keys);
$$;

revoke all on function public.existing_job_source_keys(text[]) from public, anon;
grant execute on function public.existing_job_source_keys(text[]) to authenticated;

create function public.set_site_photo_visibility(photo_id uuid, make_public boolean)
returns boolean
language plpgsql security invoker
set search_path = ''
as $$
declare
  slot text;
begin
  if not private.is_admin() then return false; end if;
  select placement into slot from public.site_photos where id = photo_id;
  if not found then return false; end if;

  perform pg_advisory_xact_lock(hashtextextended('setara.site_photos:' || slot, 0));
  if not exists (select 1 from public.site_photos where id = photo_id and placement = slot for update) then
    return false;
  end if;
  if make_public then
    if not exists (
      select 1 from storage.objects o join public.site_photos p on p.object_path = o.name
      where o.bucket_id = 'site-photos' and p.id = photo_id
    ) then return false; end if;
    update public.site_photos set is_published = false where placement = slot and id <> photo_id and is_published;
  end if;
  update public.site_photos set is_published = make_public where id = photo_id;
  return found;
end;
$$;

revoke all on function public.set_site_photo_visibility(uuid, boolean) from public, anon;
grant execute on function public.set_site_photo_visibility(uuid, boolean) to authenticated;

commit;
