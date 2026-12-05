import type { Metadata } from 'next';
import Link from 'next/link';
import { getSupabaseConfig } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { keluar, masukDenganGoogle } from './actions';

export const metadata: Metadata = { title: 'Masuk' };

export default async function MasukPage({ searchParams }: PageProps<'/masuk'>) {
  const { error } = await searchParams;
  const config = getSupabaseConfig();
  const supabase = config ? await createSupabaseServerClient(config) : null;
  const auth = supabase ? await supabase.auth.getClaims() : null;
  const signedIn = Boolean(auth?.data?.claims.sub);
  const admin = signedIn && supabase ? await supabase.rpc('is_setara_admin') : null;

  return (
    <section className="container simple-page">
      <h1>{signedIn ? 'Akun SETARA' : 'Masuk'}</h1>
      {error === 'oauth' && <p role="alert">Proses masuk gagal atau dibatalkan. Silakan coba lagi.</p>}
      {error === 'logout' && <p role="alert">Gagal keluar dari akun. Silakan coba lagi.</p>}
      {signedIn ? (
        <>
          <p>Kamu sudah masuk ke SETARA.</p>
          {admin?.data && <p><Link className="text-link" href="/admin">Buka panel admin</Link></p>}
          <form className="auth-form" action={keluar}>
            <button className="button" type="submit">Keluar</button>
          </form>
        </>
      ) : config ? (
        <>
          <p>Gunakan akun Google untuk masuk ke SETARA.</p>
          <form className="auth-form" action={masukDenganGoogle}>
            <button className="button" type="submit">Masuk dengan Google</button>
          </form>
        </>
      ) : (
        <p>Fitur masuk sedang disiapkan.</p>
      )}
      <Link className="text-link" href="/lowongan">Lihat lowongan tanpa masuk</Link>
    </section>
  );
}
