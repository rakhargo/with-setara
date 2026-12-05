begin;

create schema private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table private.admin_members (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table private.admin_members enable row level security;
revoke all on private.admin_members from public, anon, authenticated;

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.admin_members where user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public, anon, authenticated;
grant execute on function private.is_admin() to authenticated;

create type public.job_status as enum ('draft', 'published', 'closed', 'archived');

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  sector text,
  location text,
  description text,
  website_url text check (website_url ~ '^https://[^[:space:]]+$'),
  is_verified_partner boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) > 0),
  location text,
  category text,
  work_type text,
  description text,
  requirements text,
  salary text,
  accessibility_features text[],
  disability_types text[],
  source_name text not null check (length(trim(source_name)) > 0),
  source_url text not null unique check (source_url ~ '^https://[^[:space:]]+$'),
  source_checked_at timestamptz,
  closes_at timestamptz,
  status public.job_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  constraint jobs_publication_requires_review check (
    status not in ('published', 'closed') or (published_at is not null and source_checked_at is not null)
  )
);

create index jobs_company_id_idx on public.jobs (company_id);
create index jobs_published_at_idx on public.jobs (published_at desc) where status = 'published';

create table public.saved_jobs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  job_id uuid not null references public.jobs (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

create index saved_jobs_job_id_idx on public.saved_jobs (job_id);

create table public.application_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  file_name text not null check (length(trim(file_name)) between 1 and 255),
  object_path text not null unique,
  mime_type text not null default 'application/pdf' check (mime_type = 'application/pdf'),
  file_size integer not null check (file_size between 1 and 6291456),
  created_at timestamptz not null default now(),
  constraint document_path_has_owner check (
    split_part(object_path, '/', 1) = owner_id::text and split_part(object_path, '/', 2) <> ''
  )
);

create index application_documents_owner_id_idx on public.application_documents (owner_id);

create table public.site_photos (
  id uuid primary key default gen_random_uuid(),
  object_path text not null unique check (length(trim(object_path)) > 0),
  alt_text text not null check (length(trim(alt_text)) > 0),
  placement text not null check (placement in ('home_hero', 'how_it_works')),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index site_photos_published_placement_idx on public.site_photos (placement) where is_published;

alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.application_documents enable row level security;
alter table public.site_photos enable row level security;

revoke all on public.companies, public.jobs, public.site_photos, public.saved_jobs,
  public.application_documents from public, anon, authenticated;
grant select on public.companies, public.jobs, public.site_photos to anon, authenticated;
grant insert, update, delete on public.companies, public.jobs, public.site_photos to authenticated;
grant select, insert, delete on public.saved_jobs, public.application_documents to authenticated;

create policy companies_public_read on public.companies for select to anon, authenticated
using (is_published);

create policy jobs_public_read on public.jobs for select to anon, authenticated
using (
  status in ('published', 'closed')
  and published_at <= now()
  and exists (select 1 from public.companies where companies.id = jobs.company_id and companies.is_published)
);

create policy site_photos_public_read on public.site_photos for select to anon, authenticated
using (is_published);

create policy companies_admin_manage on public.companies for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

create policy jobs_admin_manage on public.jobs for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

create policy site_photos_admin_manage on public.site_photos for all to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

create policy saved_jobs_owner_read on public.saved_jobs for select to authenticated
using (user_id = (select auth.uid()));

create policy saved_jobs_owner_insert on public.saved_jobs for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.jobs join public.companies on companies.id = jobs.company_id
    where jobs.id = saved_jobs.job_id and jobs.status = 'published'
      and companies.is_published and jobs.published_at <= now()
      and (jobs.closes_at is null or jobs.closes_at > now())
  )
);

create policy saved_jobs_owner_delete on public.saved_jobs for delete to authenticated
using (user_id = (select auth.uid()));

create policy documents_owner_read on public.application_documents for select to authenticated
using (owner_id = (select auth.uid()));

create policy documents_owner_insert on public.application_documents for insert to authenticated
with check (owner_id = (select auth.uid()));

create policy documents_owner_delete on public.application_documents for delete to authenticated
using (owner_id = (select auth.uid()));

commit;
