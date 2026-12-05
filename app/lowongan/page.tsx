import type { Metadata } from 'next';
import Link from 'next/link';
import { getActiveJobs } from '@/lib/catalog';
import JobList from './job-list';

export const metadata: Metadata = { title: 'Lowongan' };

export default async function LowonganPage() {
  const { data: jobs, unavailable } = await getActiveJobs();

  return (
    <section className="container simple-page">
      <h1>Lowongan</h1>
      {unavailable ? (
        <p role="status">Daftar lowongan sedang tidak tersedia. Coba muat ulang halaman.</p>
      ) : jobs?.length ? (
        <section className="catalog-section" aria-labelledby="lowongan-aktif">
          <h2 id="lowongan-aktif">Lowongan aktif</h2>
          <JobList jobs={jobs} />
        </section>
      ) : (
        <p>Belum ada lowongan aktif.</p>
      )}
      <Link className="text-link" href="/perusahaan">Lihat direktori perusahaan</Link>
    </section>
  );
}
