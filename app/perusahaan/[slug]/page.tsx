import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getActiveJobs, getCompany } from '@/lib/catalog';
import { pageSize, readSearch } from '@/lib/catalog-search';
import { CatalogPagination } from '../../catalog-controls';
import JobList from '../../lowongan/job-list';

export default async function CompanyDetailPage({ params, searchParams }: PageProps<'/perusahaan/[slug]'>) {
  const { slug } = await params;
  const search = { ...readSearch(await searchParams), q: '' };
  const path = `/perusahaan/${slug}`;
  const [{ data: company, unavailable }, jobs] = await Promise.all([
    getCompany(slug), getActiveJobs(search, pageSize, slug),
  ]);

  if (unavailable) {
    return (
      <section className="container simple-page">
        <h1>Detail perusahaan</h1>
        <p role="status">Detail perusahaan sedang tidak tersedia. Coba muat ulang halaman.</p>
        <Link className="text-link" href="/perusahaan">Kembali ke direktori</Link>
      </section>
    );
  }
  if (!company) notFound();
  if (jobs.outOfRange) redirect(path);

  const summary = [company.sector, company.location].filter(Boolean).join(' · ');
  const website = company.website_url && URL.canParse(company.website_url) ? new URL(company.website_url) : null;

  return (
    <article className="container simple-page">
      <Link className="text-link" href="/perusahaan">Kembali ke direktori</Link>
      <h1>{company.name}</h1>
      {company.is_verified_partner && <p className="catalog-company">Mitra SETARA</p>}
      {summary && <p>{summary}</p>}
      {company.description && <p className="company-description">{company.description}</p>}
      {website?.protocol === 'https:' && <a className="text-link" href={website.href}>Buka situs perusahaan <span aria-hidden="true">↗</span></a>}
      <section className="catalog-section" aria-labelledby="lowongan-perusahaan">
        <h2 id="lowongan-perusahaan">Lowongan aktif</h2>
        {jobs.unavailable ? (
          <p role="status">Lowongan perusahaan sedang tidak tersedia.</p>
        ) : jobs.data?.length ? (
          <>
            <JobList jobs={jobs.data} />
            <CatalogPagination path={path} search={search} count={jobs.count} />
          </>
        ) : <p>Perusahaan ini belum menampilkan lowongan aktif.</p>}
      </section>
    </article>
  );
}
