import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { SupabaseConfig } from './config';

export async function createSupabaseServerClient(config: SupabaseConfig) {
  const store = await cookies();

  return createServerClient(config.url, config.key, {
    cookieOptions: config.cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            store.set(name, value, options);
          }
        } catch {
          // Server Components are read-only. The proxy handles session refresh.
        }
      },
    },
  });
}
