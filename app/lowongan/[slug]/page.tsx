import Link from '@/app/loading-link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { signInHref } from '@/lib/account-navigation';
import { formatDeadline, getJob, isPastDeadline } from '@/lib/catalog';
import { getAccount } from '@/lib/supabase/account';
import { CatalogIcon, CompanyMark } from '../../catalog-visuals';
import { LoadingIndicator } from '../../loading-indicator';
import SubmitButton from '../../submit-button';
import { removeSavedJob, saveJob } from '../../tersimpan/actions';
import SavedFeedback from '../../tersimpan/feedback';

export default async function JobDetailPage({ params, searchParams }: PageProps<'/lowongan/[slug]'>) {
  const { slug } = await params;
  const { data: job, unavailable } = await getJob(slug);

  if (unavailable) {
    return (
      <section className="container simple-page">
        <h1>Detail lowongan</h1>
        <p role="status">Detail lowongan sedang tidak tersedia. Coba muat ulang halaman.</p>
        <Link className="text-link" href="/lowongan">Kembali ke lowongan</Link>
      </section>
    );
  }
  if (!job) notFound();

  const closed = job.status === 'closed' || isPastDeadline(job.closes_at);
  const source = URL.canParse(job.source_url) ? new URL(job.source_url) : null;
  const reviewed = job.source_checked_at && new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long', timeZone: 'Asia/Jakarta',
  }).format(new Date(job.source_checked_at));

  return (
    <article className="container simple-page catalog-detail">
      <Link className="text-link catalog-back" href="/lowongan"><CatalogIcon name="back" />Kembali ke lowongan</Link>
      <header className="catalog-detail-hero">
        <div className="catalog-detail-identity">
          <CompanyMark name={job.companies.name} />
          <div>
            <Link className="catalog-company" href={`/perusahaan/${job.companies.slug}`}>{job.companies.name}</Link>
            <h1>{job.title}</h1>
          </div>
        </div>
        {(job.location || job.work_type || job.category) && (
          <div className="catalog-tags">
            {job.location && <span className="catalog-tag"><CatalogIcon name="place" />{job.location}</span>}
            {job.work_type && <span className="catalog-tag"><CatalogIcon name="work" />{job.work_type}</span>}
            {job.category && <span className="catalog-tag catalog-tag-neutral">{job.category}</span>}
          </div>
        )}
      </header>
      <div className="job-detail-layout">
        <aside className="catalog-card job-source" aria-labelledby="sumber-lowongan">
          <h2 id="sumber-lowongan"><CatalogIcon name="document" />Informasi lamaran</h2>
          <dl className="source-facts">
            <div><dt>Sumber</dt><dd>{job.source_name}</dd></div>
            {job.closes_at && <div><dt>Batas lamaran</dt><dd><time dateTime={job.closes_at}>{formatDeadline(job.closes_at)}</time></dd></div>}
            {job.salary && <div><dt>Gaji</dt><dd>{job.salary}</dd></div>}
          </dl>
          {closed ? <p className="job-status catalog-tag catalog-tag-neutral">Ditutup</p> : source?.protocol === 'https:' && (
            <a className="button job-apply" href={source.href}>Lamar di situs sumber <CatalogIcon name="external" /></a>
          )}
          {reviewed && <p className="source-review"><CatalogIcon name="check" />Sumber diperiksa <time dateTime={job.source_checked_at ?? undefined}>{reviewed}</time></p>}
          <Suspense fallback={<LoadingIndicator label="Memuat status simpanan…" />}>
            <JobAccountActions jobId={job.id} slug={slug} closed={closed} searchParams={searchParams} />
          </Suspense>
        </aside>
        <div className="job-detail">
          <section className="catalog-card detail-section detail-access">
            <h2><CatalogIcon name="access" />Dukungan aksesibilitas</h2>
            {job.accessibility_features?.length ? (
              <ul>{job.accessibility_features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
            ) : <p>Fasilitas aksesibilitas belum dikonfirmasi.</p>}
            {!!job.disability_types?.length && <p>Jenis disabilitas yang dicantumkan sumber: {job.disability_types.join(', ')}.</p>}
          </section>
          {job.description && <section className="catalog-card detail-section"><h2>Deskripsi</h2><p>{job.description}</p></section>}
          {job.requirements && <section className="catalog-card detail-section"><h2>Persyaratan</h2><p>{job.requirements}</p></section>}
        </div>
      </div>
    </article>
  );
}

async function JobAccountActions({ jobId, slug, closed, searchParams }: {
  jobId: string;
  slug: string;
  closed: boolean;
  searchParams: PageProps<'/lowongan/[slug]'>['searchParams'];
}) {
  const [account, { simpanan }] = await Promise.all([getAccount(), searchParams]);
  const saved = account && await account.supabase.from('saved_jobs').select('job_id')
    .eq('user_id', account.userId).eq('job_id', jobId).maybeSingle();
  return (
    <>
      <div className="job-account-actions">
        {saved?.error ? <p role="status">Status simpanan belum bisa dimuat.</p> : saved?.data ? (
          <form action={removeSavedJob.bind(null, jobId, slug)}><SubmitButton outline label="Hapus simpanan" pendingLabel="Menghapus simpanan…" /></form>
        ) : !closed && (account ? (
          <form action={saveJob.bind(null, slug)}><SubmitButton outline label="Simpan lowongan" pendingLabel="Menyimpan lowongan…" /></form>
        ) : <Link className="button button-outline" href={signInHref(`/lowongan/${slug}`)}>Masuk untuk menyimpan</Link>)}
        {!closed && <Link className="text-link" href="/berkas-lamaran">Siapkan berkas</Link>}
      </div>
      <SavedFeedback status={simpanan} />
    </>
  );
}
