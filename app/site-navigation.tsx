'use client';

import Link from '@/app/loading-link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Beranda' },
  { href: '/lowongan', label: 'Lowongan' },
  { href: '/perusahaan', label: 'Perusahaan' },
  { href: '/masuk', label: 'Masuk' },
];

export default function SiteNavigation({ signedIn = false }: { signedIn?: boolean }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi utama">
      <ul className="navigation">
        {items.map(({ href, label }) => (
          <li key={href}>
            <Link
              aria-current={pathname === href ? 'page' : undefined}
              className={href === '/masuk' ? 'sign-in' : undefined}
              href={href}
            >
              {href === '/masuk' && signedIn ? 'Akun' : label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
