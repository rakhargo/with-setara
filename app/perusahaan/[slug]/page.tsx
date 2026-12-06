import Link from '@/app/loading-link';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getActiveJobs, getCompany } from '@/lib/catalog';
import { pageSize, readSearch } from '@/lib/catalog-search';
import { CatalogPagination } from '../../catalog-controls';
import { CatalogIcon, CompanyMark } from '../../catalog-visuals';
import { LoadingIndicator } from '../../loading-indicator';
import JobList from '../../lowongan/job-list';

export default async function CompanyDetailPage({ params, searchParams }: PageProps<'/perusahaan/[slug]'>) {
  const { slug } = await params;
  const search = { ...readSearch(await searchParams), q: '' };
  const path = `/perusahaan/${slug}`;
  const results = getActiveJobs(search, pageSize, slug);
  const { data: company, unavailable } = await getCompany(slug);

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
  if (search.page > 1 && (await results).outOfRange) redirect(path);

  const website = company.website_url && URL.canParse(company.website_url) ? new URL(company.website_url) : null;

  return (
    <article className="container simple-page catalog-detail">
      <Link className="text-link catalog-back" href="/perusahaan"><CatalogIcon name="back" />Kembali ke direktori</Link>
      <header className="catalog-detail-hero company-detail-hero">
        <div className="catalog-detail-identity"><CompanyMark name={company.name} /><h1>{company.name}</h1></div>
        {(company.sector || company.location || company.is_verified_partner) && (
          <div className="catalog-tags">
            {company.is_verified_partner && <span className="catalog-tag catalog-tag-success"><CatalogIcon name="check" />Mitra SETARA</span>}
            {company.sector && <span className="catalog-tag"><CatalogIcon name="work" />{company.sector}</span>}
            {company.location && <span className="catalog-tag"><CatalogIcon name="place" />{company.location}</span>}
          </div>
        )}
        {company.description && <p className="company-description">{company.description}</p>}
        {website?.protocol === 'https:' && <a className="text-link catalog-back" href={website.href}>Buka situs perusahaan <CatalogIcon name="external" /></a>}
      </header>
      <section className="catalog-section" aria-labelledby="lowongan-perusahaan">
        <h2 id="lowongan-perusahaan">Lowongan aktif</h2>
        <Suspense fallback={<LoadingIndicator label="Memuat lowongan perusahaan…" cards />}>
          <CompanyJobs results={results} path={path} search={search} />
        </Suspense>
      </section>
    </article>
  );
}

async function CompanyJobs({ results, path, search }: {
  results: ReturnType<typeof getActiveJobs>;
  path: string;
  search: ReturnType<typeof readSearch>;
}) {
  const jobs = await results;
  if (jobs.unavailable) return <p role="status">Lowongan perusahaan sedang tidak tersedia.</p>;
  if (!jobs.data?.length) return <p>Perusahaan ini belum menampilkan lowongan aktif.</p>;
  return <><JobList jobs={jobs.data} /><CatalogPagination path={path} search={search} count={jobs.count} /></>;
}
