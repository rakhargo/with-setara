import { type CookieOptions, createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';
import { getSupabaseConfig } from '@/lib/supabase/config';

export async function proxy(request: NextRequest) {
  const settings = getSupabaseConfig();
  if (!settings) return NextResponse.next();

  const pendingCookies: { name: string; value: string; options: CookieOptions }[] = [];
  const responseHeaders = new Headers();
  const supabase = createServerClient(settings.url, settings.key, {
    cookieOptions: settings.cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const cookie of cookiesToSet) {
          request.cookies.set(cookie.name, cookie.value);
          pendingCookies.push(cookie);
        }
        for (const [name, value] of Object.entries(headers)) responseHeaders.set(name, value);
      },
    },
  });

  await supabase.auth.getClaims();

  const response = NextResponse.next({ request });
  for (const { name, value, options } of pendingCookies) response.cookies.set(name, value, options);
  for (const [name, value] of responseHeaders) response.headers.set(name, value);
  return response;
}

export const config = {
  matcher: ['/', '/lowongan/:path*', '/perusahaan/:path*', '/masuk', '/admin/:path*', '/berkas-lamaran/:path*', '/tersimpan/:path*',
    { source: '/foto-situs/:id', has: [{ type: 'query', key: 'pratinjau', value: '1' }] },
  ],
};
