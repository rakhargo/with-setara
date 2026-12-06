'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { uuidPattern } from '@/lib/account-navigation';
import { isPhotoSlot, photoBucket, photoFileType, photoLimit, photoMimeTypes } from '@/lib/site-photos';
import { getAdminAccess } from '@/lib/supabase/admin';

type PhotoState = { error?: string; success?: string };

export async function uploadPhoto(_state: PhotoState, form: FormData): Promise<PhotoState> {
  const access = await getAdminAccess();
  if (access.status !== 'allowed') return { error: 'Sesi admin tidak tersedia. Masuk kembali lalu coba lagi.' };

  const file = form.get('photo');
  const alt = form.get('alt');
  const placement = form.get('placement');
  if (typeof alt !== 'string' || !alt.trim() || alt.trim().length > 180) return { error: 'Isi deskripsi foto hingga 180 karakter.' };
  if (typeof placement !== 'string' || !isPhotoSlot(placement)) return { error: 'Pilih area penayangan foto.' };
  if (!(file instanceof File) || !file.size || file.size > photoLimit) return { error: 'Pilih foto JPG, PNG, atau WebP maksimal 3 MiB.' };
  const extension = await photoFileType(file);
  if (!extension) return { error: 'Berkas tidak dikenali sebagai foto JPG, PNG, atau WebP.' };
  const mime = photoMimeTypes[extension];
  const id = crypto.randomUUID();
  const path = `${placement}/${id}.${extension}`;
  const storage = access.supabase.storage.from(photoBucket);
  const upload = await storage.upload(path, file.slice(0, file.size, mime), { contentType: mime });
  if (upload.error) return { error: 'Foto gagal diunggah. Coba lagi.' };

  const table = access.supabase.from('site_photos');
  const saved = await table.insert({ id, object_path: path, alt_text: alt.trim(), placement });
  if (saved.error) {
    const existing = await table.select('id').eq('id', id).maybeSingle();
    if (!existing.error && !existing.data) await storage.remove([path]);
    if (!existing.data) return { error: 'Data foto gagal disimpan. Coba lagi.' };
  }
  revalidatePath('/admin');
  return { success: 'Foto tersimpan sebagai draf. Periksa pratinjau sebelum menayangkannya.' };
}

export async function changePhotoVisibility(id: string, visible: boolean) {
  const access = await getAdminAccess();
  if (access.status !== 'allowed') redirect('/admin');
  if (!uuidPattern.test(id) || typeof visible !== 'boolean') redirect('/admin?notice=photo-failed#foto-admin');
  const result = await access.supabase.rpc('set_site_photo_visibility', { photo_id: id, make_public: visible });
  if (result.error || !result.data) redirect('/admin?notice=photo-failed#foto-admin');
  revalidatePath('/');
  revalidatePath('/admin');
  redirect(`/admin?notice=${visible ? 'photo-published' : 'photo-hidden'}#foto-admin`);
}
