import { createClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from './supabase/config';
import type { Database } from './supabase/database.types';

function createCatalogClient() {
  const config = getSupabaseConfig();
  if (!config) return null;

  return createClient<Database>(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, options) => fetch(input, { ...options, cache: 'no-store' }) },
  });
}

export async function getActiveJobs(limit = 24) {
  const client = createCatalogClient();
  if (!client) return { data: null, unavailable: true };

  const { data, error } = await client.from('jobs')
    .select('slug,title,location,work_type,closes_at,companies!inner(name)')
    .eq('status', 'published')
    .or(`closes_at.is.null,closes_at.gt.${new Date().toISOString()}`)
    .order('published_at', { ascending: false })
    .order('id')
    .limit(limit);
  return { data, unavailable: Boolean(error) };
}

export async function getJob(slug: string) {
  const client = createCatalogClient();
  if (!client) return { data: null, unavailable: true };

  const { data, error } = await client.from('jobs')
    .select('title,location,category,work_type,description,requirements,salary,accessibility_features,disability_types,source_name,source_url,closes_at,status,companies!inner(name)')
    .eq('slug', slug)
    .maybeSingle();
  return { data, unavailable: Boolean(error) };
}

export async function getCompanies() {
  const client = createCatalogClient();
  if (!client) return { data: null, unavailable: true };

  const { data, error } = await client.from('companies')
    .select('slug,name,sector,location,description,is_verified_partner')
    .order('name')
    .limit(24);
  return { data, unavailable: Boolean(error) };
}

export function formatDeadline(value: string) {
  return `${new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta',
  }).format(new Date(value))} WIB`;
}

export function isPastDeadline(value: string | null) {
  return value !== null && Date.parse(value) <= Date.now();
}
