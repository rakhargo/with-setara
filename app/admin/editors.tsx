'use client';

import PendingButton from '../pending-button';

import Link from '@/app/loading-link';
import { useActionState, useId } from 'react';
import type { Tables } from '@/lib/supabase/database.types';
import { type EditorState, saveCompany, saveJob } from './actions';

type Company = Tables<'companies'>;
type Job = Tables<'jobs'>;

function Field({ label, name, value = '', type = 'text', required, maxLength = 240 }: {
  label: string; name: string; value?: string; type?: string; required?: boolean; maxLength?: number;
}) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <input name={name} type={type} defaultValue={value} required={required} maxLength={maxLength} />
    </label>
  );
}

function TextArea({ label, name, value = '', hint }: { label: string; name: string; value?: string; hint?: string }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      {hint && <small id={hintId}>{hint}</small>}
      <textarea name={name} id={id} aria-describedby={hintId} defaultValue={value} rows={3} maxLength={4000} />
    </div>
  );
}

export function CompanyEditor({ company }: { company?: Company }) {
  const initial: EditorState = { values: {
    name: company?.name ?? '',
    sector: company?.sector ?? '',
    location: company?.location ?? '',
    description: company?.description ?? '',
    website_url: company?.website_url ?? '',
    is_published: company?.is_published ? 'on' : '',
  } };
  const [{ values, message }, action, pending] = useActionState(saveCompany.bind(null, company?.id ?? null), initial);

  return (
    <form className="admin-editor" action={action}>
      <h3>{company ? 'Edit perusahaan' : 'Tambah perusahaan'}</h3>
      {message && <p className="admin-feedback" role="alert">{message}</p>}
      <div className="admin-fields">
        <Field label="Nama perusahaan" name="name" value={values.name} required maxLength={160} />
        <Field label="Sektor" name="sector" value={values.sector} />
        <Field label="Lokasi" name="location" value={values.location} />
        <Field label="Situs perusahaan" name="website_url" type="url" value={values.website_url} maxLength={2048} />
      </div>
      <TextArea label="Deskripsi" name="description" value={values.description} />
      <label className="admin-checkbox"><input type="checkbox" name="is_published" defaultChecked={values.is_published === 'on'} /> Tampilkan di direktori perusahaan</label>
      <div className="admin-actions">
        <PendingButton pending={pending} pendingLabel="Menyimpan perusahaan…" label="Simpan perusahaan" />
        {company && <Link className="text-link" href="/admin#perusahaan-admin">Batal edit</Link>}
      </div>
    </form>
  );
}

function wibInput(value: string | null | undefined) {
  if (!value) return '';
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date(value)).replace(' ', 'T');
}

export function JobEditor({ job, companies }: { job?: Job; companies: Company[] }) {
  const initial: EditorState = { values: {
    title: job?.title ?? '', company_id: job?.company_id ?? '', location: job?.location ?? '',
    category: job?.category ?? '', work_type: job?.work_type ?? '', salary: job?.salary ?? '',
    description: job?.description ?? '', requirements: job?.requirements ?? '',
    accessibility_features: job?.accessibility_features?.join('\n') ?? '',
    disability_types: job?.disability_types?.join('\n') ?? '',
    source_name: job?.source_name ?? '', source_url: job?.source_url ?? '',
    closes_at: wibInput(job?.closes_at), source_reviewed: '',
  } };
  const [{ values, message }, action, pending] = useActionState(saveJob.bind(null, job?.id ?? null), initial);

  if (!companies.length) return <p><a href="#perusahaan-admin">Tambahkan perusahaan</a> untuk mulai membuat lowongan.</p>;

  return (
    <form className="admin-editor" action={action}>
      <h3>{job ? 'Edit lowongan' : 'Tambah draf lowongan'}</h3>
      {message && <p className="admin-feedback" role="alert">{message}</p>}
      <div className="admin-fields">
        <Field label="Posisi" name="title" value={values.title} required />
        <div className="admin-field">
          <label htmlFor="job-company">Perusahaan</label>
          <select key={values.company_id} id="job-company" name="company_id" required defaultValue={values.company_id}>
            <option value="" disabled>Pilih perusahaan</option>
            {companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
          </select>
        </div>
        <Field label="Lokasi" name="location" value={values.location} />
        <Field label="Kategori" name="category" value={values.category} />
        <Field label="Jenis kerja" name="work_type" value={values.work_type} />
        <Field label="Gaji jika tercantum" name="salary" value={values.salary} />
      </div>
      <TextArea label="Deskripsi" name="description" value={values.description} />
      <TextArea label="Persyaratan" name="requirements" value={values.requirements} />
      <div className="admin-fields">
        <TextArea label="Fasilitas aksesibilitas" name="accessibility_features" value={values.accessibility_features} hint="Satu fasilitas per baris. Biarkan kosong jika belum dikonfirmasi." />
        <TextArea label="Jenis disabilitas" name="disability_types" value={values.disability_types} hint="Satu jenis per baris. Isi sesuai sumber." />
        <Field label="Nama sumber" name="source_name" value={values.source_name} required />
        <Field label="Tautan pengumuman posisi" name="source_url" type="url" value={values.source_url} required maxLength={2048} />
        <div className="admin-field">
          <label htmlFor="job-deadline">Batas lamaran (WIB)</label>
          <small id="job-deadline-hint">Gunakan jam 23.59 jika sumber hanya menyebut tanggal.</small>
          <input id="job-deadline" name="closes_at" type="datetime-local" aria-describedby="job-deadline-hint" defaultValue={values.closes_at} />
        </div>
      </div>
      {job?.status === 'published' && (
        <label className="admin-checkbox"><input type="checkbox" name="source_reviewed" defaultChecked={values.source_reviewed === 'on'} required /> Saya sudah memeriksa pengumuman asli dan lowongan masih aktif.</label>
      )}
      <div className="admin-actions">
        <PendingButton pending={pending} pendingLabel="Menyimpan lowongan…" label={job?.status === 'published' ? 'Simpan perubahan' : 'Simpan draf'} />
        {job && <Link className="text-link" href="/admin#lowongan-admin">Batal edit</Link>}
      </div>
    </form>
  );
}
