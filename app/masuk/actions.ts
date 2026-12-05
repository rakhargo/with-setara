'use server';

import { redirect } from 'next/navigation';
import { getSupabaseConfig } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function masukDenganGoogle() {
  const config = getSupabaseConfig();
  if (!config) redirect('/masuk?error=oauth');

  const supabase = await createSupabaseServerClient(config);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: new URL('/auth/callback', config.siteOrigin).href },
  });

  if (error || !data.url) redirect('/masuk?error=oauth');
  redirect(data.url);
}

export async function keluar() {
  const config = getSupabaseConfig();
  if (!config) redirect('/masuk');

  const supabase = await createSupabaseServerClient(config);
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) redirect('/masuk?error=logout');
  redirect('/masuk');
}
