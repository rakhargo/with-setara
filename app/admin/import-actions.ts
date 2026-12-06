'use server';

import { revalidatePath } from 'next/cache';
import { draftSlug, jobDraft, type JobValues, jobFields, jobSourceKey } from '@/lib/admin-jobs';
import { type CsvColumn, csvFields, csvLimit, readCsv, requiredColumns } from '@/lib/job-csv';
import { getAdminAccess } from '@/lib/supabase/admin';

type ResultRow = { line: number; title: string; status: 'valid' | 'duplicate' | 'invalid' | 'saved' | 'failed'; message: string };
type ImportResult = { error?: string; rows?: ResultRow[]; imported?: number };
type Draft = NonNullable<ReturnType<typeof jobDraft>['job']>;

export async function importJobs(form: FormData, confirm: boolean): Promise<ImportResult> {
  const access = await getAdminAccess();
  if (access.status !== 'allowed') return { error: 'Sesi admin tidak tersedia. Masuk kembali lalu coba lagi.' };
  const file = form.get('csv');
  if (!(file instanceof File) || !file.size || file.size > csvLimit || !file.name.toLowerCase().endsWith('.csv')) {
    return { error: 'Pilih berkas CSV berukuran maksimal 200 KiB.' };
  }

  let records: ReturnType<typeof readCsv>;
  try {
    const contents = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
    records = readCsv(contents);
  } catch (error) {
    return { error: error instanceof Error && !(error instanceof TypeError) ? error.message : 'Simpan berkas dengan encoding UTF-8.' };
  }
  const [header, ...body] = records;
  if (!header || !body.length) return { error: 'CSV harus berisi header dan minimal satu lowongan.' };
  const headers = header.cells.map((name) => name.toLowerCase());
  if (new Set(headers).size !== headers.length || headers.some((key) => !Object.hasOwn(csvFields, key))
    || requiredColumns.some((required) => !headers.includes(required))) {
    return { error: 'Header CSV tidak sesuai. Gunakan nama kolom dari template dan pastikan semua kolom wajib ada.' };
  }

  const companies = await access.supabase.from('companies').select('id,name,slug').order('name');
  if (companies.error) return { error: 'Daftar perusahaan gagal dimuat. Coba lagi.' };
  const results: ResultRow[] = [];
  const candidates = new Map<string, { row: ResultRow; job: Draft }>();
  for (const { line, cells } of body) {
    const values = Object.fromEntries(jobFields.map((key) => [key, ''])) as JobValues;
    headers.forEach((key, index) => { values[csvFields[key as CsvColumn]] = cells[index] ?? ''; });
    const row: ResultRow = { line, title: values.title, status: 'invalid', message: 'Jumlah kolom berbeda dari header.' };
    results.push(row);
    if (cells.length !== headers.length) continue;
    if (cells.some((cell) => cell.includes('\0'))) {
      row.message = 'Hapus karakter yang tidak didukung dari baris ini.';
      continue;
    }

    const company = values.company_id.toLowerCase();
    const matches = companies.data.filter((entry) => entry.slug === company || entry.name.toLowerCase() === company);
    if (matches.length !== 1) {
      row.message = matches.length ? 'Nama perusahaan ambigu. Gunakan slug dari panel admin.' : 'Perusahaan belum ditemukan. Tambahkan di panel admin atau periksa penulisannya.';
      continue;
    }
    values.company_id = matches[0].id;
    values.accessibility_features = values.accessibility_features.replaceAll('|', '\n');
    values.disability_types = values.disability_types.replaceAll('|', '\n');
    const draft = jobDraft(values);
    if (draft.error !== undefined) {
      row.message = draft.error;
      continue;
    }
    const key = jobSourceKey(draft.job.source_url);
    if (candidates.has(key)) {
      row.status = 'duplicate';
      row.message = 'Tautan sumber sudah dipakai oleh baris sebelumnya.';
      continue;
    }
    row.status = 'valid';
    row.message = 'Siap disimpan sebagai draf.';
    candidates.set(key, { row, job: draft.job });
  }

  if (candidates.size) {
    const existing = await access.supabase.rpc('existing_job_source_keys', { keys: [...candidates.keys()] });
    if (existing.error) return { error: 'Tautan sumber belum bisa diperiksa. Coba lagi.' };
    for (const { source_url_key } of existing.data) {
      const candidate = candidates.get(source_url_key);
      if (!candidate) continue;
      candidate.row.status = 'duplicate';
      candidate.row.message = 'Tautan sumber sudah terdaftar di SETARA.';
      candidates.delete(source_url_key);
    }
  }
  if (!confirm) return { rows: results };
  if (!candidates.size) return { rows: results, imported: 0 };

  const drafts = Array.from(candidates.values(), ({ job }) => ({ ...job, slug: draftSlug(job.title), status: 'draft' as const }));
  const inserted = await access.supabase.from('jobs').upsert(drafts, { onConflict: 'source_url_key', ignoreDuplicates: true }).select('source_url_key');
  if (inserted.error) {
    for (const { row } of candidates.values()) {
      row.status = 'failed';
      row.message = 'Penyimpanan draf gagal. Coba impor kembali.';
    }
    return { rows: results, imported: 0 };
  }

  const savedKeys = new Set(inserted.data.map(({ source_url_key }) => source_url_key));
  for (const [key, { row }] of candidates) {
    row.status = savedKeys.has(key) ? 'saved' : 'duplicate';
    row.message = row.status === 'saved' ? 'Tersimpan sebagai draf. Periksa sumber sebelum menerbitkan.' : 'Tautan sudah terdaftar saat impor diproses.';
  }
  revalidatePath('/admin');
  return { rows: results, imported: savedKeys.size };
}
