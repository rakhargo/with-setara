'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { draftSlug, httpsUrl, jobDraft, jobFields, slugify } from '@/lib/admin-jobs';
import { isPastDeadline } from '@/lib/catalog';
import { getAdminAccess } from '@/lib/supabase/admin';
import type { TablesUpdate } from '@/lib/supabase/database.types';

export type EditorState = { values: Record<string, string>; message?: string };

const companyFields = ['name', 'sector', 'location', 'description', 'website_url', 'is_published'] as const;

function fields<K extends string>(form: FormData, names: readonly K[]) {
  return Object.fromEntries(names.map((name) => {
    const value = form.get(name);
    return [name, typeof value === 'string' ? value.trim() : ''];
  })) as Record<K, string>;
}

function finish(notice: string, section: string, slug?: string): never {
  revalidatePath('/admin');
  revalidatePath('/');
  revalidatePath('/lowongan');
  revalidatePath('/perusahaan');
  revalidatePath('/perusahaan/[slug]', 'page');
  if (slug) revalidatePath(`/lowongan/${slug}`);
  redirect(`/admin?notice=${notice}#${section}`);
}

export async function saveCompany(id: string | null, _state: EditorState, formData: FormData): Promise<EditorState> {
  const values = fields(formData, companyFields);
  const access = await getAdminAccess();
  if (access.status !== 'allowed') return { values, message: 'Sesi admin tidak tersedia. Masuk kembali lalu coba lagi.' };
  if (!values.name || values.name.length > 160) return { values, message: 'Isi nama perusahaan hingga 160 karakter.' };

  const website = httpsUrl(values.website_url);
  if (values.website_url && !website) return { values, message: 'Gunakan alamat situs perusahaan yang dimulai dengan https://.' };

  const company = {
    name: values.name,
    sector: values.sector || null,
    location: values.location || null,
    description: values.description || null,
    website_url: website,
    is_published: values.is_published === 'on',
  };
  const table = access.supabase.from('companies');
  const { data, error } = await (id
    ? table.update(company).eq('id', id)
    : table.insert({ ...company, slug: slugify(company.name) })
  ).select('id').maybeSingle();

  if (error?.code === '23505') return { values, message: 'Perusahaan dengan nama yang sama sudah ada. Pilih perusahaan itu untuk mengubah datanya.' };
  if (error || !data) return { values, message: 'Perusahaan gagal disimpan. Coba lagi.' };
  revalidatePath('/lowongan/[slug]', 'page');
  finish('company-saved', 'perusahaan-admin');
}

export async function saveJob(id: string | null, _state: EditorState, formData: FormData): Promise<EditorState> {
  const values = fields(formData, jobFields);
  const access = await getAdminAccess();
  if (access.status !== 'allowed') return { values, message: 'Sesi admin tidak tersedia. Masuk kembali lalu coba lagi.' };
  const draft = jobDraft(values);
  if ('error' in draft) return { values, message: draft.error };
  const job = draft.job;
  const company = await access.supabase.from('companies').select('is_published').eq('id', job.company_id).maybeSingle();
  if (company.error || !company.data) return { values, message: 'Pilih perusahaan yang tersedia di panel admin.' };

  const table = access.supabase.from('jobs');
  let existingStatus: 'draft' | 'published' = 'draft';
  let sourceCheckedAt: string | null = null;

  if (id) {
    const existing = await table.select('status').eq('id', id).maybeSingle();
    if (existing.error || (existing.data?.status !== 'draft' && existing.data?.status !== 'published')) {
      return { values, message: 'Lowongan ini sudah tidak bisa diedit. Buka kembali daftar lowongan admin.' };
    }
    existingStatus = existing.data.status;
    if (existingStatus === 'published') {
      if (values.source_reviewed !== 'on' || !company.data.is_published || isPastDeadline(job.closes_at)) {
        return { values, message: 'Untuk menyimpan perubahan lowongan terbit, cek sumber yang masih aktif, tenggat, dan status perusahaan.' };
      }
      sourceCheckedAt = new Date().toISOString();
    }
  }

  const { data, error } = await (id
    ? table.update({ ...job, source_checked_at: sourceCheckedAt }).eq('id', id).eq('status', existingStatus)
    : table.insert({ ...job, slug: draftSlug(job.title) })
  ).select('slug').maybeSingle();

  if (error?.code === '23505') return { values, message: 'Tautan sumber ini sudah dipakai. Buka lowongan yang sudah ada untuk mengeditnya.' };
  if (error || !data) return { values, message: 'Lowongan gagal disimpan. Jika statusnya berubah, buka kembali dari daftar.' };
  finish(existingStatus === 'draft' ? 'draft-saved' : 'job-saved', 'lowongan-admin', data.slug);
}

export async function changeJobStatus(id: string, target: 'published' | 'closed' | 'archived', formData: FormData) {
  const access = await getAdminAccess();
  if (access.status !== 'allowed') redirect('/admin');

  const table = access.supabase.from('jobs');
  const { data: job, error } = await table.select('status,company_id,source_url,closes_at,companies!inner(is_published)').eq('id', id).maybeSingle();
  if (error || !job) redirect('/admin?notice=change-failed#lowongan-admin');

  let patch: TablesUpdate<'jobs'>;
  let notice: string;

  if (target === 'published' && job.status === 'draft') {
    if (formData.get('source_reviewed') !== 'on' || !job.companies.is_published || !httpsUrl(job.source_url) || isPastDeadline(job.closes_at)) {
      redirect('/admin?notice=check-source#lowongan-admin');
    }
    const now = new Date().toISOString();
    patch = { status: target, published_at: now, source_checked_at: now };
    notice = 'job-published';
  } else if (target === 'closed' && job.status === 'published') {
    patch = { status: target };
    notice = 'job-closed';
  } else if (target === 'archived' && (job.status === 'draft' || job.status === 'closed')) {
    patch = { status: target };
    notice = 'job-archived';
  } else {
    redirect('/admin?notice=change-failed#lowongan-admin');
  }

  let update = table.update(patch).eq('id', id).eq('status', job.status);
  if (target === 'published') {
    update = update.eq('company_id', job.company_id).eq('source_url', job.source_url);
    update = job.closes_at ? update.eq('closes_at', job.closes_at) : update.is('closes_at', null);
  }
  const updated = await update.select('slug').maybeSingle();
  if (updated.error || !updated.data) redirect('/admin?notice=change-failed#lowongan-admin');
  finish(notice, 'lowongan-admin', updated.data.slug);
}
