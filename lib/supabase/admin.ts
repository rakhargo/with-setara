import { getSupabaseConfig } from './config';
import { createSupabaseServerClient } from './server';

export async function getAdminAccess() {
  const config = getSupabaseConfig();
  if (!config) return { status: 'unavailable' } as const;

  const supabase = await createSupabaseServerClient(config);
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims.sub) return { status: 'signed-out' } as const;

  const admin = await supabase.rpc('is_setara_admin');
  if (admin.error) return { status: 'unavailable' } as const;
  if (!admin.data) return { status: 'denied' } as const;

  return { status: 'allowed', supabase } as const;
}
