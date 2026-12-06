import Link from 'next/link';
import { notFound } from 'next/navigation';
import { signInHref } from '@/lib/account-navigation';
import { formatDeadline, getJob, isPastDeadline } from '@/lib/catalog';
import { getAccount } from '@/lib/supabase/account';
import SubmitButton from '../../submit-button';
import { removeSavedJob, saveJob } from '../../tersimpan/actions';
import SavedFeedback from '../../tersimpan/feedback';

export default async function JobDetailPage({ params, searchParams }: PageProps<'/lowongan/[slug]'>) {
  const { slug } = await params;
  const [{ data: job, unavailable }, account, { simpanan }] = await Promise.all([getJob(slug), getAccount(), searchParams]);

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
  const summary = [job.location, job.category, job.work_type].filter(Boolean).join(' · ');
  const source = URL.canParse(job.source_url) ? new URL(job.source_url) : null;
  const saved = account && await account.supabase.from('saved_jobs').select('job_id')
    .eq('user_id', account.userId).eq('job_id', job.id).maybeSingle();

  return (
    <article className="container simple-page">
      <Link className="text-link" href="/lowongan">Kembali ke lowongan</Link>
      <div className="job-detail-layout">
        <div className="job-detail">
          <p className="catalog-company"><Link href={`/perusahaan/${job.companies.slug}`}>{job.companies.name}</Link></p>
          <h1>{job.title}</h1>
          {summary && <p>{summary}</p>}
          {job.description && <section><h2>Deskripsi</h2><p>{job.description}</p></section>}
          {job.requirements && <section><h2>Persyaratan</h2><p>{job.requirements}</p></section>}
          <section>
            <h2>Dukungan aksesibilitas</h2>
            {job.accessibility_features?.length ? (
              <ul>{job.accessibility_features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
            ) : <p>Belum dikonfirmasi.</p>}
            {!!job.disability_types?.length && <p>Jenis disabilitas yang dicantumkan sumber: {job.disability_types.join(', ')}.</p>}
          </section>
        </div>
        <aside className="catalog-card job-source" aria-labelledby="sumber-lowongan">
          <h2 id="sumber-lowongan">Informasi lamaran</h2>
          <dl>
            <dt>Sumber</dt><dd>{job.source_name}</dd>
            {job.closes_at && <><dt>Batas lamaran</dt><dd><time dateTime={job.closes_at}>{formatDeadline(job.closes_at)}</time></dd></>}
            {job.salary && <><dt>Gaji</dt><dd>{job.salary}</dd></>}
          </dl>
          {closed ? <p className="job-status">Ditutup</p> : source?.protocol === 'https:' && (
            <a className="button" href={source.href}>Lamar di situs sumber <span aria-hidden="true">↗</span></a>
          )}
          <div className="job-account-actions">
            {saved?.error ? <p role="status">Status simpanan belum bisa dimuat.</p> : saved?.data ? (
              <form action={removeSavedJob.bind(null, job.id, slug)}><SubmitButton outline label="Hapus simpanan" /></form>
            ) : !closed && (account ? (
              <form action={saveJob.bind(null, slug)}><SubmitButton outline label="Simpan lowongan" /></form>
            ) : <Link className="button button-outline" href={signInHref(`/lowongan/${slug}`)}>Masuk untuk menyimpan</Link>)}
            {!closed && <Link className="text-link" href="/berkas-lamaran">Siapkan berkas</Link>}
          </div>
          <SavedFeedback status={simpanan} />
        </aside>
      </div>
    </article>
  );
}
