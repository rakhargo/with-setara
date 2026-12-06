import type { Metadata } from 'next';
import Link from '@/app/loading-link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { signInHref } from '@/lib/account-navigation';
import { getAccount } from '@/lib/supabase/account';
import { LoadingIndicator } from '../loading-indicator';
import SubmitButton from '../submit-button';
import { deleteDocument } from './actions';
import DownloadLink from './download-link';
import UploadForm from './upload-form';

export const metadata: Metadata = { title: 'Berkas lamaran' };

export default async function ApplicationDocumentsPage({ searchParams }: PageProps<'/berkas-lamaran'>) {
  const account = await getAccount();
  if (!account) redirect(signInHref('/berkas-lamaran'));

  return (
    <section className="container simple-page">
      <Link className="text-link" href="/masuk">Kembali ke akun</Link>
      <h1>Berkas lamaran</h1>
      <p>Simpan CV atau dokumen lamaran di akunmu. Unduh berkas saat ingin melampirkannya di situs lowongan.</p>
      <UploadForm />
      <section className="catalog-section" aria-labelledby="berkas-tersimpan">
        <h2 id="berkas-tersimpan">Berkas tersimpan</h2>
        <Suspense fallback={<LoadingIndicator label="Memuat berkas lamaran…" cards />}>
          <Documents account={account} searchParams={searchParams} />
        </Suspense>
      </section>
    </section>
  );
}

async function Documents({ account, searchParams }: {
  account: NonNullable<Awaited<ReturnType<typeof getAccount>>>;
  searchParams: PageProps<'/berkas-lamaran'>['searchParams'];
}) {
  const [{ berkas }, { data, error }] = await Promise.all([
    searchParams,
    account.supabase.from('application_documents').select('id,file_name,file_size').eq('owner_id', account.userId)
      .order('created_at', { ascending: false }).order('id'),
  ]);

  return (
    <>
      {berkas === 'dihapus' && <p className="account-success" role="status">Berkas dihapus.</p>}
      {berkas === 'gagal' && <p role="alert">Berkas gagal dihapus. Coba lagi.</p>}
      {error ? <p role="alert">Daftar berkas belum bisa dimuat. Coba muat ulang halaman.</p> : data?.length ? (
        <ul className="catalog-grid">
          {data.map((file) => (
            <li className="catalog-card account-record" key={file.id}>
              <h3>{file.file_name}</h3>
              <p>{new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(file.file_size / 1024)} KiB</p>
              <div className="account-record-actions">
                <DownloadLink href={`/berkas-lamaran/${file.id}/unduh`} name={file.file_name} />
                <form action={deleteDocument.bind(null, file.id)}>
                  <SubmitButton outline label={`Hapus ${file.file_name}`} pendingLabel="Menghapus berkas…" />
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : <p>Belum ada berkas lamaran.</p>}
    </>
  );
}
