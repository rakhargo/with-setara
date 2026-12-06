'use client';

import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { Spinner } from '../loading-indicator';

export default function DownloadLink({ href, name }: { href: string; name: string }) {
  const download = useRef<AbortController | null>(null);
  const [state, setState] = useState<'pending' | 'success' | 'error' | null>(null);
  useEffect(() => () => download.current?.abort(), []);

  async function handleDownload(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (download.current) return;

    const request = new AbortController();
    download.current = request;
    setState('pending');
    try {
      const response = await fetch(href, { signal: request.signal });
      if (!response.ok) throw new Error('Download failed');
      const file = await response.blob();
      if (request.signal.aborted) return;
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
      setState('success');
    } catch {
      if (!request.signal.aborted) setState('error');
    } finally {
      download.current = null;
    }
  }

  return (
    <div>
      <a className="text-link" href={href} aria-label={`Unduh ${name}`} aria-disabled={state === 'pending' || undefined} onClick={handleDownload}>
        {state === 'pending' && <Spinner />}
        {state === 'pending' ? 'Menyiapkan unduhan…' : 'Unduh PDF'}
      </a>
      <span className="visually-hidden" role="status">
        {state === 'pending' ? 'Menyiapkan unduhan PDF…' : state === 'success' ? 'Unduhan PDF dimulai.' : ''}
      </span>
      {state === 'error' && <p role="alert">Berkas gagal diunduh. Coba lagi.</p>}
    </div>
  );
}
