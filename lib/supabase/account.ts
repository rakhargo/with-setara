import { cache } from 'react';
import { getSupabaseConfig } from './config';
import { createSupabaseServerClient } from './server';

export const getAccount = cache(async () => {
  const config = getSupabaseConfig();
  if (!config) return null;

  const supabase = await createSupabaseServerClient(config);
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;
  return typeof userId === 'string' ? { config, supabase, userId } : null;
});
