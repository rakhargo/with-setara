import { createClient } from '@supabase/supabase-js';
import { companyFilters, type FilterOptions, initialSearch, jobFilters, pageSize, type Search } from './catalog-search';
import { getSupabaseConfig } from './supabase/config';
import type { Database } from './supabase/database.types';

export function createCatalogClient() {
  const config = getSupabaseConfig();
  if (!config) return null;

  return createClient<Database>(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, options) => fetch(input, { ...options, cache: 'no-store' }) },
  });
}

export async function getPublishedSitePhotos() {
  const client = createCatalogClient();
  if (!client) return [];
  const { data } = await client.from('site_photos').select('id,alt_text,placement').eq('is_published', true);
  return data ?? [];
}

export async function getActiveJobs(search: Search = initialSearch, limit = pageSize, company?: string) {
  const client = createCatalogClient();
  if (!client) return { data: null, count: 0, unavailable: true, outOfRange: false };

  const offset = (search.page - 1) * limit;
  const { data, count, error } = await client.rpc('search_active_jobs', {
    keyword: search.q || undefined,
    filter_location: search.lokasi,
    filter_category: search.kategori,
    filter_work_type: search.jenis,
    filter_accessibility: search.akses,
    filter_disability: search.disabilitas,
    filter_company: company,
  }, { get: true, count: 'exact' })
    .select('id,slug,title,location,category,work_type,closes_at,company_slug,company_name,published_at')
    .order('published_at', { ascending: false })
    .order('id')
    .range(offset, offset + limit - 1);
  const outOfRange = search.page > 1 && (error?.code === 'PGRST103' || (!error && !data?.length));
  return { data, count: count ?? 0, unavailable: Boolean(error) && !outOfRange, outOfRange };
}

export async function getJob(slug: string) {
  const client = createCatalogClient();
  if (!client) return { data: null, unavailable: true };

  const { data, error } = await client.from('jobs')
    .select('id,title,location,category,work_type,description,requirements,salary,accessibility_features,disability_types,source_name,source_url,source_checked_at,closes_at,status,companies!inner(name,slug)')
    .eq('slug', slug)
    .maybeSingle();
  return { data, unavailable: Boolean(error) };
}

export async function getCompanies(search: Search) {
  const client = createCatalogClient();
  if (!client) return { data: null, count: 0, unavailable: true, outOfRange: false };

  const offset = (search.page - 1) * pageSize;
  const { data, count, error } = await client.rpc('search_published_companies', {
    keyword: search.q || undefined,
    filter_sector: search.sektor,
    filter_location: search.lokasi,
  }, { get: true, count: 'exact' })
    .select('id,slug,name,sector,location,description,is_verified_partner')
    .order('name')
    .order('id')
    .range(offset, offset + pageSize - 1);
  const outOfRange = search.page > 1 && (error?.code === 'PGRST103' || (!error && !data?.length));
  return { data, count: count ?? 0, unavailable: Boolean(error) && !outOfRange, outOfRange };
}

export async function getCompany(slug: string) {
  const client = createCatalogClient();
  if (!client) return { data: null, unavailable: true };

  const { data, error } = await client.from('companies')
    .select('name,sector,location,description,website_url,is_verified_partner')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  return { data, unavailable: Boolean(error) };
}

export async function getCatalogFilters(catalog: 'jobs' | 'companies'): Promise<FilterOptions> {
  const client = createCatalogClient();
  if (!client) return {};

  const options: FilterOptions = {};
  const { data } = await client.rpc('catalog_filter_options', { catalog }, { get: true });
  for (const { name } of catalog === 'jobs' ? jobFilters : companyFilters) {
    options[name] = data?.filter((row) => row.filter_name === name).map((row) => row.filter_value) ?? [];
  }
  return options;
}

export function formatDeadline(value: string) {
  const date = new Date(value);
  const timeZone = 'Asia/Jakarta';
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).format(date);
  // End-of-day cutoffs represent source announcements that only specify a date.
  if (clock === '23:59:59') {
    return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone }).format(date);
  }
  return `${new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long', timeStyle: 'short', timeZone,
  }).format(date)} WIB`;
}

export function isPastDeadline(value: string | null) {
  return value !== null && Date.parse(value) <= Date.now();
}
