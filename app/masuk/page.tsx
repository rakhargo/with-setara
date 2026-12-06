import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { accountDestination } from '@/lib/account-navigation';
import { getSupabaseConfig } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { keluar, masukDenganGoogle } from './actions';

export const metadata: Metadata = { title: 'Masuk' };

export default async function MasukPage({ searchParams }: PageProps<'/masuk'>) {
  const { error, next } = await searchParams;
  const destination = accountDestination(next);
  const config = getSupabaseConfig();
  const supabase = config ? await createSupabaseServerClient(config) : null;
  const auth = supabase ? await supabase.auth.getClaims() : null;
  const signedIn = Boolean(auth?.data?.claims.sub);
  if (signedIn && destination) redirect(destination);
  const admin = signedIn && supabase ? await supabase.rpc('is_setara_admin') : null;

  return (
    <section className="container simple-page">
      <h1>{signedIn ? 'Akun SETARA' : 'Masuk'}</h1>
      {error === 'oauth' && <p role="alert">Proses masuk gagal atau dibatalkan. Silakan coba lagi.</p>}
      {error === 'logout' && <p role="alert">Gagal keluar dari akun. Silakan coba lagi.</p>}
      {signedIn ? (
        <>
          <p>Kamu sudah masuk ke SETARA.</p>
          <ul className="account-links">
            <li><Link className="text-link" href="/tersimpan">Lowongan tersimpan</Link></li>
            <li><Link className="text-link" href="/berkas-lamaran">Berkas lamaran</Link></li>
          </ul>
          {admin?.data && <p><Link className="text-link" href="/admin">Buka panel admin</Link></p>}
          <form className="auth-form" action={keluar}>
            <button className="button" type="submit">Keluar</button>
          </form>
        </>
      ) : config ? (
        <>
          <p>Gunakan akun Google untuk masuk ke SETARA.</p>
          <form className="auth-form" action={masukDenganGoogle}>
            {destination && <input type="hidden" name="next" value={destination} />}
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
