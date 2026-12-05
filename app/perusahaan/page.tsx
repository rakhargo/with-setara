import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCatalogFilters, getCompanies } from '@/lib/catalog';
import { companyFilters, readSearch, searchHref } from '@/lib/catalog-search';
import { CatalogPagination, CatalogSearchForm } from '../catalog-controls';

export const metadata: Metadata = { title: 'Perusahaan' };

export default async function PerusahaanPage({ searchParams }: PageProps<'/perusahaan'>) {
  const search = readSearch(await searchParams, companyFilters);
  const [{ data: companies, count, unavailable, outOfRange }, options] = await Promise.all([
    getCompanies(search), getCatalogFilters('companies'),
  ]);
  if (outOfRange) redirect(searchHref('/perusahaan', search));

  return (
    <section className="container simple-page">
      <h1>Direktori perusahaan</h1>
      <CatalogSearchForm path="/perusahaan" keywordLabel="Nama perusahaan" search={search} filters={companyFilters} options={options} />
      {unavailable ? (
        <p role="status">Direktori perusahaan sedang tidak tersedia. Coba muat ulang halaman.</p>
      ) : companies?.length ? (
        <section className="catalog-section" aria-labelledby="hasil-perusahaan">
          <h2 id="hasil-perusahaan">{count} perusahaan ditemukan</h2>
          <ul className="catalog-grid">
            {companies.map((company) => (
              <li className="catalog-card" key={company.slug}>
                <h3><Link href={`/perusahaan/${company.slug}`}>{company.name}</Link></h3>
                {(company.sector || company.location) && <p>{[company.sector, company.location].filter(Boolean).join(' · ')}</p>}
                {company.description && <p>{company.description}</p>}
                {company.is_verified_partner && <p className="catalog-company">Mitra SETARA</p>}
              </li>
            ))}
          </ul>
          <CatalogPagination path="/perusahaan" search={search} count={count} />
        </section>
      ) : (
        <p role="status">{search.q || search.sektor || search.lokasi ? 'Tidak ada perusahaan yang sesuai. Coba ubah kata kunci atau reset pencarian.' : 'Belum ada perusahaan yang ditampilkan.'}</p>
      )}
    </section>
  );
}
