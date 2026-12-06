import type { Metadata } from 'next';
import Link from '@/app/loading-link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { signInHref } from '@/lib/account-navigation';
import { isPastDeadline } from '@/lib/catalog';
import { getAccount } from '@/lib/supabase/account';
import { LoadingIndicator } from '../loading-indicator';
import SubmitButton from '../submit-button';
import { removeSavedJob } from './actions';
import SavedFeedback from './feedback';

export const metadata: Metadata = { title: 'Lowongan tersimpan' };

export default async function SavedJobsPage({ searchParams }: PageProps<'/tersimpan'>) {
  const account = await getAccount();
  if (!account) redirect(signInHref('/tersimpan'));

  return (
    <section className="container simple-page">
      <Link className="text-link" href="/masuk">Kembali ke akun</Link>
      <h1>Lowongan tersimpan</h1>
      <Suspense fallback={<LoadingIndicator label="Memuat lowongan tersimpan…" cards />}>
        <SavedJobs account={account} searchParams={searchParams} />
      </Suspense>
      <Link className="text-link" href="/lowongan">Jelajahi lowongan</Link>
    </section>
  );
}

async function SavedJobs({ account, searchParams }: {
  account: NonNullable<Awaited<ReturnType<typeof getAccount>>>;
  searchParams: PageProps<'/tersimpan'>['searchParams'];
}) {
  const [{ simpanan }, { data, error }] = await Promise.all([
    searchParams,
    account.supabase.from('saved_jobs')
      .select('job_id,jobs(slug,title,status,closes_at,published_at,companies(name,is_published))')
      .eq('user_id', account.userId)
      .order('created_at', { ascending: false }).order('job_id'),
  ]);

  return (
    <>
      <SavedFeedback status={simpanan} />
      {error ? <p role="alert">Simpanan belum bisa dimuat. Coba muat ulang halaman.</p> : data?.length ? (
        <ul className="catalog-grid">
          {data.map(({ job_id, jobs: job }) => {
            const visible = job && (job.status === 'published' || job.status === 'closed')
              && job.companies?.is_published && job.published_at && Date.parse(job.published_at) <= Date.now();
            return (
              <li className="catalog-card account-record" key={job_id}>
                <h2>{visible ? <Link href={`/lowongan/${job.slug}`}>{job.title}</Link> : 'Lowongan tidak tersedia'}</h2>
                {visible && (
                  <>
                    <p>{job.companies?.name}</p>
                    {(job.status === 'closed' || isPastDeadline(job.closes_at)) && <p className="job-status">Ditutup</p>}
                  </>
                )}
                <form action={removeSavedJob.bind(null, job_id, undefined)}>
                  <SubmitButton outline label={visible ? `Hapus simpanan ${job.title}` : 'Hapus simpanan'} pendingLabel="Menghapus simpanan…" />
                </form>
              </li>
            );
          })}
        </ul>
      ) : <p>Kamu belum menyimpan lowongan.</p>}
    </>
  );
}
