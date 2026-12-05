import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Perusahaan' };

export default function PerusahaanPage() {
  return (
    <section className="container simple-page">
      <h1>Perusahaan</h1>
      <p>Belum ada perusahaan yang ditampilkan.</p>
      <Link className="text-link" href="/lowongan">Lihat halaman lowongan</Link>
    </section>
  );
}
