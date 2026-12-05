import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Lowongan' };

export default function LowonganPage() {
  return (
    <section className="container simple-page">
      <h1>Lowongan</h1>
      <p>Belum ada lowongan yang diterbitkan.</p>
      <Link className="text-link" href="/perusahaan">Lihat direktori perusahaan</Link>
    </section>
  );
}
