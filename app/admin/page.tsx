import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isPastDeadline } from '@/lib/catalog';
import { getAdminAccess } from '@/lib/supabase/admin';
import type { Enums } from '@/lib/supabase/database.types';
import { changeJobStatus } from './actions';
import { CompanyEditor, JobEditor } from './editors';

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

  const query = await searchParams;
  const [companiesResult, jobsResult] = await Promise.all([
    access.supabase.from('companies').select('*').order('name'),
    access.supabase.from('jobs').select('*,companies!inner(name)').order('created_at', { ascending: false }),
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
      </nav>
      {message && <p className="admin-feedback" role="status">{message}</p>}

      <section className="admin-section" id="perusahaan-admin" aria-labelledby="judul-perusahaan-admin">
        <h2 id="judul-perusahaan-admin">Perusahaan</h2>
        <CompanyEditor key={editingCompany?.id ?? 'new-company'} company={editingCompany} />
        {!!companies.length && (
          <ul className="admin-records" aria-label="Daftar perusahaan">
            {companies.map((company) => (
              <li key={company.id}>
                <span><strong>{company.name}</strong> · {company.is_published ? 'Tampil di direktori' : 'Draf'}</span>
                <Link className="text-link" href={`/admin?company=${company.id}#perusahaan-admin`}>Edit<span className="visually-hidden"> {company.name}</span></Link>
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
                      <button className="button" type="submit">Terbitkan</button>
                    </form>
                  )}
                  {job.status === 'published' && (
                    <form action={changeJobStatus.bind(null, job.id, 'closed')}><button className="button button-outline" type="submit">Tutup</button></form>
                  )}
                  {(job.status === 'draft' || job.status === 'closed') && (
                    <form action={changeJobStatus.bind(null, job.id, 'archived')}><button className="button button-outline" type="submit">Arsipkan</button></form>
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
