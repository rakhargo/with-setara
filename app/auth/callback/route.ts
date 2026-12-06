import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { accountDestination, returnCookie, signInHref } from '@/lib/account-navigation';
import { getSupabaseConfig } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const config = getSupabaseConfig();
  const code = request.nextUrl.searchParams.get('code');
  const next = accountDestination(request.cookies.get(returnCookie)?.value);
  let location = next ? `${signInHref(next)}&error=oauth` : '/masuk?error=oauth';

  if (config && code) {
    const supabase = await createSupabaseServerClient(config);
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) location = next ?? '/masuk';
  }

  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: location, 'Cache-Control': 'private, no-store' },
  });
  response.cookies.set(returnCookie, '', { ...config?.cookieOptions, path: '/auth/callback', maxAge: 0 });
  return response;
}
