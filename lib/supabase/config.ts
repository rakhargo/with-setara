export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const siteUrl = process.env.SETARA_SITE_URL?.trim();

  if (!url || !key || !siteUrl || !URL.canParse(url) || !URL.canParse(siteUrl)) {
    return null;
  }

  const site = new URL(siteUrl);
  if (!['http:', 'https:'].includes(site.protocol)) return null;

  return {
    url,
    key,
    siteOrigin: site.origin,
    cookieOptions: { httpOnly: true, secure: site.protocol === 'https:', sameSite: 'lax' as const },
  };
}

export type SupabaseConfig = NonNullable<ReturnType<typeof getSupabaseConfig>>;
