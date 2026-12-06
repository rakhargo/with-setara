import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getActiveJobs, getCatalogFilters } from '@/lib/catalog';
import { jobFilters, readSearch, searchHref } from '@/lib/catalog-search';
import { CatalogPagination, CatalogSearchForm } from '../catalog-controls';
import { LoadingIndicator } from '../loading-indicator';
import JobList from './job-list';

export const metadata: Metadata = { title: 'Lowongan' };

export default async function LowonganPage({ searchParams }: PageProps<'/lowongan'>) {
  const search = readSearch(await searchParams, jobFilters);
  const results = getActiveJobs(search);
  const filters = getCatalogFilters('jobs');
  if (search.page > 1 && (await results).outOfRange) redirect(searchHref('/lowongan', search));

  return (
    <section className="container simple-page">
      <h1>Lowongan</h1>
      <Suspense fallback={<LoadingIndicator label="Memuat lowongan…" cards />}>
        <Results search={search} results={results} filters={filters} />
      </Suspense>
    </section>
  );
}

async function Results({ search, results, filters }: {
  search: ReturnType<typeof readSearch>;
  results: ReturnType<typeof getActiveJobs>;
  filters: ReturnType<typeof getCatalogFilters>;
}) {
  const [{ data: jobs, count, unavailable }, options] = await Promise.all([
    results, filters,
  ]);

  return (
    <>
      <CatalogSearchForm path="/lowongan" keywordLabel="Posisi atau perusahaan" search={search} filters={jobFilters} options={options} />
      {unavailable ? (
        <p role="status">Daftar lowongan sedang tidak tersedia. Coba muat ulang halaman.</p>
      ) : jobs?.length ? (
        <section className="catalog-section" aria-labelledby="lowongan-aktif">
          <h2 id="lowongan-aktif">{count} lowongan ditemukan</h2>
          <JobList jobs={jobs} />
          <CatalogPagination path="/lowongan" search={search} count={count} />
        </section>
      ) : (
        <p role="status">{search.q || jobFilters.some(({ name }) => search[name]) ? 'Tidak ada lowongan yang sesuai. Coba ubah kata kunci atau reset pencarian.' : 'Belum ada lowongan aktif.'}</p>
      )}
    </>
  );
}
