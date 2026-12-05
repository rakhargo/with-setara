import type { NextRequest } from 'next/server';
import { getSupabaseConfig } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const config = getSupabaseConfig();
  const code = request.nextUrl.searchParams.get('code');
  let location = '/masuk?error=oauth';

  if (config && code) {
    const supabase = await createSupabaseServerClient(config);
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) location = '/masuk';
  }

  return new Response(null, {
    status: 303,
    headers: { Location: location, 'Cache-Control': 'private, no-store' },
  });
}
