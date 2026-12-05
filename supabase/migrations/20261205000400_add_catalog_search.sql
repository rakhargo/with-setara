begin;

create view public.active_jobs with (security_invoker = true) as
select
  j.id,
  j.slug,
  j.title,
  c.slug as company_slug,
  c.name as company_name,
  j.location,
  j.category,
  j.work_type,
  j.accessibility_features,
  j.disability_types,
  j.closes_at,
  j.published_at
from public.jobs j
join public.companies c on c.id = j.company_id
where j.status = 'published'
  and j.published_at <= now()
  and (j.closes_at is null or j.closes_at > now())
  and c.is_published;

revoke all on public.active_jobs from public, anon, authenticated;
grant select on public.active_jobs to anon, authenticated;

create function public.search_active_jobs(
  keyword text default null,
  filter_location text default null,
  filter_category text default null,
  filter_work_type text default null,
  filter_accessibility text default null,
  filter_disability text default null,
  filter_company text default null
)
returns setof public.active_jobs
language sql
stable
security invoker
set search_path = ''
as $$
  select j.*
  from public.active_jobs j
  where (nullif(btrim(keyword), '') is null
      or strpos(lower(concat_ws(' ', j.title, j.company_name)), lower(btrim(keyword))) > 0)
    and (filter_location is null or j.location = filter_location)
    and (filter_category is null or j.category = filter_category)
    and (filter_work_type is null or j.work_type = filter_work_type)
    and (filter_accessibility is null or filter_accessibility = any (j.accessibility_features))
    and (filter_disability is null or filter_disability = any (j.disability_types))
    and (filter_company is null or j.company_slug = filter_company);
$$;

create function public.search_published_companies(
  keyword text default null,
  filter_sector text default null,
  filter_location text default null
)
returns setof public.companies
language sql
stable
security invoker
set search_path = ''
as $$
  select c.*
  from public.companies c
  where c.is_published
    and (nullif(btrim(keyword), '') is null or strpos(lower(c.name), lower(btrim(keyword))) > 0)
    and (filter_sector is null or c.sector = filter_sector)
    and (filter_location is null or c.location = filter_location);
$$;

create function public.catalog_filter_options(catalog text)
returns table (filter_name text, filter_value text)
language sql
stable
security invoker
set search_path = ''
as $$
  select distinct options.filter_name, options.filter_value
  from (
    select 'lokasi' as filter_name, j.location as filter_value from public.active_jobs j where catalog = 'jobs'
    union all select 'kategori', j.category from public.active_jobs j where catalog = 'jobs'
    union all select 'jenis', j.work_type from public.active_jobs j where catalog = 'jobs'
    union all select 'akses', unnest(j.accessibility_features) from public.active_jobs j where catalog = 'jobs'
    union all select 'disabilitas', unnest(j.disability_types) from public.active_jobs j where catalog = 'jobs'
    union all select 'sektor', c.sector from public.companies c where catalog = 'companies' and c.is_published
    union all select 'lokasi', c.location from public.companies c where catalog = 'companies' and c.is_published
  ) options
  where nullif(btrim(options.filter_value), '') is not null
  order by options.filter_name, options.filter_value;
$$;

revoke all on function public.search_active_jobs(text, text, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.search_published_companies(text, text, text) from public, anon, authenticated;
revoke all on function public.catalog_filter_options(text) from public, anon, authenticated;

grant execute on function public.search_active_jobs(text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.search_published_companies(text, text, text) to anon, authenticated;
grant execute on function public.catalog_filter_options(text) to anon, authenticated;

commit;
