import '@fontsource-variable/lexend';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './globals.css';

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: { default: 'SETARA', template: '%s | SETARA' },
  description: 'Cari lowongan kerja inklusif untuk penyandang disabilitas.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <a className="skip-link" href="#konten-utama">Lewati ke konten utama</a>
        <header className="site-header">
          <div className="container header-content">
            <Link className="brand" href="/" aria-label="SETARA, Beranda">
              <Image src="/setara-logo.jpeg" alt="" width={1408} height={768} />
            </Link>
            <nav aria-label="Navigasi utama">
              <ul className="navigation">
                <li><Link href="/lowongan">Lowongan</Link></li>
                <li><Link href="/perusahaan">Perusahaan</Link></li>
                <li><Link href="/masuk">Masuk</Link></li>
              </ul>
            </nav>
          </div>
        </header>
        <main id="konten-utama" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
