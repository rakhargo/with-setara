import type { Metadata } from 'next';
import Link from 'next/link';
import { getCompanies } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Perusahaan' };

export default async function PerusahaanPage() {
  const { data: companies, unavailable } = await getCompanies();

  return (
    <section className="container simple-page">
      <h1>Perusahaan</h1>
      {unavailable ? (
        <p role="status">Direktori perusahaan sedang tidak tersedia. Coba muat ulang halaman.</p>
      ) : companies?.length ? (
        <ul className="catalog-grid catalog-section">
          {companies.map((company) => (
            <li className="catalog-card" key={company.slug}>
              <h2>{company.name}</h2>
              {(company.sector || company.location) && <p>{[company.sector, company.location].filter(Boolean).join(' · ')}</p>}
              {company.description && <p>{company.description}</p>}
              {company.is_verified_partner && <p className="catalog-company">Mitra SETARA</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p>Belum ada perusahaan di direktori.</p>
      )}
      <Link className="text-link" href="/lowongan">Lihat lowongan</Link>
    </section>
  );
}
