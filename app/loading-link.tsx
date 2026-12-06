'use client';

import Link, { useLinkStatus } from 'next/link';
import type { ComponentProps } from 'react';
import { Spinner } from './loading-indicator';

function LinkFeedback() {
  const { pending } = useLinkStatus();
  return (
    <>
      {pending && <span className="loading-link-spinner"><Spinner /></span>}
      <span className="visually-hidden" role="status">{pending ? 'Memuat halaman…' : ''}</span>
    </>
  );
}

export default function LoadingLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props}>{children}<LinkFeedback /></Link>;
}
