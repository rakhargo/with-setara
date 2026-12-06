'use client';

import { useRef, useState } from 'react';
import { csvLimit } from '@/lib/job-csv';
import { importJobs } from './import-actions';

const statusLabels = { valid: 'Siap', duplicate: 'Duplikat', invalid: 'Perlu diperbaiki', saved: 'Draf tersimpan', failed: 'Gagal' };

export default function ImportForm() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof importJobs>>>({});
  const [pending, setPending] = useState(false);
  const canConfirm = result.rows?.some((row) => row.status === 'valid');

  async function processFile(confirm: boolean) {
    const file = fileInput.current?.files?.[0];
    if (!file || pending) return;
    if (file.size > csvLimit) {
      setResult({ error: 'Pilih berkas CSV berukuran maksimal 200 KiB.' });
      return;
    }
    setPending(true);
    try {
      const form = new FormData();
      form.set('csv', file);
      setResult(await importJobs(form, confirm));
    } catch {
      setResult({ error: 'CSV belum bisa diproses. Coba lagi.' });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="admin-editor">
      <a className="text-link" href="/template-lowongan.csv" download>Unduh template CSV</a>
      <form className="admin-form" onSubmit={(event) => { event.preventDefault(); void processFile(false); }}>
        <label className="admin-field" htmlFor="job-csv">Pilih CSV lowongan</label>
        <p id="csv-help">Gunakan UTF-8 dengan pemisah koma. Maksimal 100 lowongan dan 200 KiB. Isi perusahaan dengan nama atau slug di panel. Tenggat memakai format YYYY-MM-DDTHH:MM dalam WIB. Pisahkan beberapa fasilitas dengan tanda |.</p>
        <input id="job-csv" ref={fileInput} type="file" accept=".csv,text/csv" required disabled={pending}
          aria-describedby={result.error ? 'csv-help csv-error' : 'csv-help'} onChange={() => setResult({})} />
        <div className="admin-actions">
          <button type="submit" className="button button-outline" disabled={pending}>Pratinjau CSV</button>
          {canConfirm && <button type="button" className="button" disabled={pending} onClick={() => void processFile(true)}>Impor sebagai draf</button>}
        </div>
      </form>
      <p id="csv-error" role="alert">{result.error}</p>
      <p role="status">{pending ? 'CSV sedang diproses…' : result.imported !== undefined
        ? `${result.imported} draf tersimpan.` : result.rows && `Pratinjau ${result.rows.length} baris siap diperiksa.`}</p>
      {result.rows && (
        <ul className="admin-records" aria-label="Hasil per baris CSV">
          {result.rows.map((row) => (
            <li key={row.line}>
              <div>
                <strong>Baris {row.line}{row.title && ` · ${row.title}`} · {statusLabels[row.status]}</strong>
                <p className="admin-record-meta">{row.message}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
