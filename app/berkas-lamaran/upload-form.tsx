'use client';

import { createClient } from '@supabase/supabase-js';
import { useRef, useState } from 'react';
import { documentBucket, documentLimit, hasPdfHeader, pdfType } from '@/lib/application-documents';
import PendingButton from '../pending-button';
import { finishDocumentUpload, prepareDocumentUpload } from './actions';

let uploadClient: ReturnType<typeof createClient> | undefined;

export default function UploadForm() {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [pending, setPending] = useState(false);
  const [uploaded, setUploaded] = useState<{ id: string; name: string } | null>(null);

  async function upload() {
    const file = input.current?.files?.[0];
    if (!file || pending) return;
    setPending(true);
    setStatus('');
    setError('');
    setInvalid(false);

    try {
      let document = uploaded;
      if (!document) {
        if (!/^[^/\\]+\.pdf$/i.test(file.name.trim()) || file.name.length > 255 || (file.type && file.type !== pdfType)
          || file.size > documentLimit || !await hasPdfHeader(file)) {
          setInvalid(true);
          setError('Pilih berkas PDF yang valid dengan ukuran maksimal 6 MiB.');
          return;
        }
        const id = crypto.randomUUID();
        const ticket = await prepareDocumentUpload(id);
        if ('error' in ticket) {
          setError(ticket.error ?? 'Unggahan belum bisa dimulai. Coba lagi.');
          return;
        }
        uploadClient ??= createClient(ticket.url, ticket.key, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        });
        const result = await uploadClient.storage.from(documentBucket)
          .uploadToSignedUrl(ticket.path, ticket.token, file.slice(0, file.size, pdfType));
        if (result.error) {
          setError('Gagal mengunggah PDF. Coba lagi.');
          return;
        }
        document = { id, name: file.name };
        setUploaded(document);
      }

      const saved = await finishDocumentUpload(document.id, document.name);
      if ('error' in saved) {
        setError(saved.error);
        if (!saved.retry) setUploaded(null);
        return;
      }
      setUploaded(null);
      if (input.current) input.current.value = '';
      setStatus(`${document.name} berhasil disimpan.`);
    } catch {
      setError('Penyimpanan berkas belum selesai. Coba lagi.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="upload-form" onSubmit={(event) => { event.preventDefault(); void upload(); }}>
      <label htmlFor="application-pdf">Pilih berkas lamaran</label>
      <p id="pdf-help">Format PDF, maksimal 6 MiB per berkas.</p>
      <input ref={input} id="application-pdf" type="file" accept=".pdf,application/pdf" required disabled={pending}
        aria-invalid={invalid || undefined} aria-describedby={error ? 'pdf-help pdf-error' : 'pdf-help'}
        onChange={() => { setUploaded(null); setInvalid(false); setError(''); setStatus(''); }} />
      <div>
        <PendingButton pending={pending} pendingLabel="Menyimpan berkas…" label={uploaded ? 'Selesaikan penyimpanan' : 'Unggah PDF'} />
      </div>
      <p id="pdf-error" role="alert">{error}</p>
      <p className={status ? 'account-success' : undefined} role="status">{status}</p>
    </form>
  );
}
