import '@fontsource-variable/lexend';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './globals.css';

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getAccount } from '@/lib/supabase/account';
import SiteNavigation from './site-navigation';

export const metadata: Metadata = {
  title: { default: 'SETARA', template: '%s | SETARA' },
  description: 'Cari lowongan kerja inklusif untuk penyandang disabilitas.',
  icons: { icon: { url: '/setara-logo.jpeg', type: 'image/jpeg' } },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const account = await getAccount();
  return (
    <html lang="id">
      <body>
        <a className="skip-link" href="#konten-utama">Lewati ke konten utama</a>
        <header className="site-header">
          <div className="container header-content">
            <Link className="brand" href="/" aria-label="with.setara, Beranda">
              <Image src="/setara-logo.jpeg" alt="" width={1408} height={768} sizes="76px" />
              <span>with.setara</span>
            </Link>
            <SiteNavigation signedIn={Boolean(account)} />
          </div>
        </header>
        <main id="konten-utama" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
