import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getActiveJobs, getCatalogFilters } from '@/lib/catalog';
import { jobFilters, readSearch, searchHref } from '@/lib/catalog-search';
import { CatalogPagination, CatalogSearchForm } from '../catalog-controls';
import JobList from './job-list';

export const metadata: Metadata = { title: 'Lowongan' };

export default async function LowonganPage({ searchParams }: PageProps<'/lowongan'>) {
  const search = readSearch(await searchParams, jobFilters);
  const [{ data: jobs, count, unavailable, outOfRange }, options] = await Promise.all([
    getActiveJobs(search), getCatalogFilters('jobs'),
  ]);
  if (outOfRange) redirect(searchHref('/lowongan', search));

  return (
    <section className="container simple-page">
      <h1>Lowongan</h1>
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
    </section>
  );
}
