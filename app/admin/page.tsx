import type { Metadata } from 'next';
import Link from '@/app/loading-link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { isPastDeadline } from '@/lib/catalog';
import { isPhotoSlot, photoSlots } from '@/lib/site-photos';
import { getAdminAccess } from '@/lib/supabase/admin';
import type { Enums } from '@/lib/supabase/database.types';
import { LoadingIndicator } from '../loading-indicator';
import SubmitButton from '../submit-button';
import { changeJobStatus } from './actions';
import { CompanyEditor, JobEditor } from './editors';
import ImportForm from './import-form';
import { changePhotoVisibility } from './photo-actions';
import PhotoForm from './photo-form';

export const metadata: Metadata = { title: 'Panel admin', robots: { index: false, follow: false } };

const labels: Record<Enums<'job_status'>, string> = {
  draft: 'Draf', published: 'Terbit', closed: 'Ditutup', archived: 'Diarsipkan',
};

const notices = new Map([
  ['company-saved', 'Perusahaan tersimpan.'],
  ['draft-saved', 'Draf lowongan tersimpan.'],
  ['job-saved', 'Perubahan lowongan tersimpan.'],
  ['job-published', 'Lowongan sudah terbit.'],
  ['job-closed', 'Lowongan sudah ditutup.'],
  ['job-archived', 'Lowongan masuk arsip.'],
  ['check-source', 'Sebelum terbit, pastikan perusahaan tampil di direktori, tautan sudah diperiksa, dan tenggat belum lewat.'],
  ['change-failed', 'Status gagal diubah. Muat ulang daftar, lalu coba lagi.'],
  ['photo-published', 'Foto sudah tampil di situs.'],
  ['photo-hidden', 'Foto disembunyikan dari situs.'],
  ['photo-failed', 'Penayangan foto gagal diubah. Coba lagi.'],
]);

export default async function AdminPage({ searchParams }: PageProps<'/admin'>) {
  const access = await getAdminAccess();
  if (access.status === 'signed-out') redirect('/masuk');
  if (access.status !== 'allowed') {
    return (
      <section className="container simple-page">
        <h1>Panel admin</h1>
        <p role="status">{access.status === 'denied' ? 'Akun ini belum memiliki akses admin.' : 'Panel admin sedang tidak tersedia.'}</p>
        <Link className="text-link" href="/masuk">Kembali ke akun</Link>
      </section>
    );
  }

  return (
    <Suspense fallback={<section className="container simple-page"><h1>Panel admin</h1><LoadingIndicator label="Memuat panel admin…" cards /></section>}>
      <AdminContent access={access} searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminContent({ access, searchParams }: {
  access: Extract<Awaited<ReturnType<typeof getAdminAccess>>, { status: 'allowed' }>;
  searchParams: PageProps<'/admin'>['searchParams'];
}) {
  const query = await searchParams;
  const [companiesResult, jobsResult, photosResult] = await Promise.all([
    access.supabase.from('companies').select('*').order('name'),
    access.supabase.from('jobs').select('*,companies!inner(name)').order('created_at', { ascending: false }),
    access.supabase.from('site_photos').select('id,alt_text,placement,is_published').order('created_at', { ascending: false }),
  ]);

  if (!companiesResult.data || !jobsResult.data) {
    return <section className="container simple-page"><h1>Panel admin</h1><p role="status">Data admin gagal dimuat. Coba muat ulang halaman.</p></section>;
  }

  const companies = companiesResult.data;
  const jobs = jobsResult.data;
  const editingCompany = companies.find((company) => company.id === query.company);
  const editingJob = jobs.find((job) => job.id === query.job && (job.status === 'draft' || job.status === 'published'));
  const message = typeof query.notice === 'string' ? notices.get(query.notice) : undefined;

  return (
    <div className="container simple-page admin-page">
      <h1>Panel admin</h1>
      <nav className="admin-jump" aria-label="Bagian panel admin">
        <a className="text-link" href="#perusahaan-admin">Perusahaan</a>
        <a className="text-link" href="#lowongan-admin">Lowongan</a>
        <a className="text-link" href="#impor-admin">Impor CSV</a>
        <a className="text-link" href="#foto-admin">Foto situs</a>
      </nav>
      {message && <p className="admin-feedback" role="status">{message}</p>}

      <section className="admin-section" id="perusahaan-admin" aria-labelledby="judul-perusahaan-admin">
        <h2 id="judul-perusahaan-admin">Perusahaan</h2>
        <CompanyEditor key={editingCompany?.id ?? 'new-company'} company={editingCompany} />
        {!!companies.length && (
          <ul className="admin-records" aria-label="Daftar perusahaan">
            {companies.map((company) => (
              <li key={company.id}>
                <div>
                  <span><strong>{company.name}</strong> · {company.is_published ? 'Tampil di direktori' : 'Draf'}</span>
                  <p className="admin-record-meta">Slug untuk CSV <code>{company.slug}</code></p>
                </div>
                <Link className="text-link" href={`/admin?company=${company.id}#perusahaan-admin`}>Edit<span className="visually-hidden"> {company.name}</span></Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="admin-section" id="impor-admin" aria-labelledby="judul-impor-admin">
        <h2 id="judul-impor-admin">Impor lowongan dari CSV</h2>
        <ImportForm />
      </section>

      <section className="admin-section" id="foto-admin" aria-labelledby="judul-foto-admin">
        <h2 id="judul-foto-admin">Foto situs</h2>
        <p>Setiap area menampilkan satu foto. Menayangkan foto baru akan menyembunyikan foto sebelumnya di area yang sama.</p>
        <PhotoForm />
        {photosResult.error && <p role="alert">Daftar foto gagal dimuat. Coba muat ulang halaman.</p>}
        {!!photosResult.data?.length && (
          <ul className="admin-records" aria-label="Daftar foto admin">
            {photosResult.data.map((photo) => (
              <li key={photo.id}>
                <div>
                  <strong>{photo.alt_text}</strong>
                  <p className="admin-record-meta">{isPhotoSlot(photo.placement) ? photoSlots[photo.placement] : photo.placement} · {photo.is_published ? 'Tayang' : 'Draf'}</p>
                </div>
                <div className="admin-actions">
                  <a className="text-link" href={`/foto-situs/${photo.id}?pratinjau=1`} target="_blank" rel="noreferrer">Pratinjau<span className="visually-hidden"> {photo.alt_text} (tab baru)</span></a>
                  <form action={changePhotoVisibility.bind(null, photo.id, !photo.is_published)}>
                    <SubmitButton outline label={<>{photo.is_published ? 'Sembunyikan' : 'Tayangkan'}<span className="visually-hidden"> {photo.alt_text}</span></>}
                      pendingLabel={photo.is_published ? 'Menyembunyikan foto…' : 'Menayangkan foto…'} />
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="admin-section" id="lowongan-admin" aria-labelledby="judul-lowongan-admin">
        <h2 id="judul-lowongan-admin">Lowongan</h2>
        <JobEditor key={editingJob?.id ?? 'new-job'} job={editingJob} companies={companies} />
        {jobs.length ? (
          <ul className="admin-records" aria-label="Daftar lowongan admin">
            {jobs.map((job) => (
              <li key={job.id}>
                <div>
                  <strong>{job.title}</strong>
                  <p className="admin-record-meta">{job.companies.name} · {job.status === 'published' && isPastDeadline(job.closes_at) ? 'Tenggat lewat' : labels[job.status]}</p>
                </div>
                <div className="admin-actions">
                  {(job.status === 'draft' || job.status === 'published') && (
                    <Link className="text-link" href={`/admin?job=${job.id}#lowongan-admin`}>Edit<span className="visually-hidden"> {job.title}</span></Link>
                  )}
                  {job.status === 'draft' && (
                    <form className="admin-publish" action={changeJobStatus.bind(null, job.id, 'published')}>
                      <a className="text-link" href={job.source_url} target="_blank" rel="noreferrer">Periksa sumber <span aria-hidden="true">↗</span></a>
                      <label className="admin-checkbox"><input name="source_reviewed" type="checkbox" required /> Sumber sesuai dan lowongan aktif</label>
                      <SubmitButton label="Terbitkan" pendingLabel="Menerbitkan lowongan…" />
                    </form>
                  )}
                  {job.status === 'published' && (
                    <form action={changeJobStatus.bind(null, job.id, 'closed')}><SubmitButton outline label="Tutup" pendingLabel="Menutup lowongan…" /></form>
                  )}
                  {(job.status === 'draft' || job.status === 'closed') && (
                    <form action={changeJobStatus.bind(null, job.id, 'archived')}><SubmitButton outline label="Arsipkan" pendingLabel="Mengarsipkan lowongan…" /></form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : <p>Belum ada lowongan.</p>}
      </section>
    </div>
  );
}
