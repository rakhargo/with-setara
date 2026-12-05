import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { SupabaseConfig } from './config';
import type { Database } from './database.types';

export async function createSupabaseServerClient(config: SupabaseConfig) {
  const store = await cookies();

  return createServerClient<Database>(config.url, config.key, {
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
