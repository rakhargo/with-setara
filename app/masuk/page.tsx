import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Masuk' };

export default function MasukPage() {
  return (
    <section className="container simple-page">
      <h1>Masuk</h1>
      <p>Fitur masuk sedang disiapkan.</p>
      <Link className="text-link" href="/lowongan">Lihat lowongan tanpa masuk</Link>
    </section>
  );
}
