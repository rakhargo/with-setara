'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { accountDestination, returnCookie, signInHref } from '@/lib/account-navigation';
import { getSupabaseConfig } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function masukDenganGoogle(form: FormData) {
  const next = accountDestination(form.get('next'));
  const errorHref = next ? `${signInHref(next)}&error=oauth` : '/masuk?error=oauth';
  const config = getSupabaseConfig();
  if (!config) redirect(errorHref);

  const supabase = await createSupabaseServerClient(config);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: new URL('/auth/callback', config.siteOrigin).href },
  });

  if (error || !data.url) redirect(errorHref);
  const store = await cookies();
  store.set(returnCookie, next ?? '', { ...config.cookieOptions, path: '/auth/callback', maxAge: next ? 600 : 0 });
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
