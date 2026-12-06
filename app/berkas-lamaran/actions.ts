'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { signInHref, uuidPattern } from '@/lib/account-navigation';
import { documentBucket, documentLimit, hasPdfHeader, pdfType } from '@/lib/application-documents';
import { getAccount } from '@/lib/supabase/account';

const page = '/berkas-lamaran';
const signInMessage = 'Sesi kamu berakhir. Masuk lagi untuk melanjutkan.';

export async function prepareDocumentUpload(id: string) {
  const account = await getAccount();
  if (!account) return { error: signInMessage };
  if (!uuidPattern.test(id)) return { error: 'Unggahan tidak valid.' };

  const path = `${account.userId}/${id}.pdf`;
  const { data, error } = await account.supabase.storage.from(documentBucket).createSignedUploadUrl(path);
  if (error) return { error: 'Unggahan belum bisa dimulai. Coba lagi.' };
  return { path, token: data.token, url: account.config.url, key: account.config.key };
}

export async function finishDocumentUpload(id: string, name: string): Promise<{ success: true } | { error: string; retry?: boolean }> {
  const account = await getAccount();
  if (!account) return { error: signInMessage };
  if (!uuidPattern.test(id) || typeof name !== 'string' || name.length > 255 || !/^[^/\\]+\.pdf$/i.test(name.trim())) {
    return { error: 'Nama berkas PDF tidak valid.' };
  }
  const objectPath = `${account.userId}/${id}.pdf`;
  const table = account.supabase.from('application_documents');
  const existing = await table.select('id').eq('owner_id', account.userId).eq('id', id).maybeSingle();
  const retry = { error: 'Berkas belum tercatat. Coba selesaikan penyimpanan lagi.', retry: true };
  if (existing.error) return retry;
  if (!existing.data) {
    const storage = account.supabase.storage.from(documentBucket);
    const { data: file, error } = await storage.download(objectPath, {}, { cache: 'no-store' });
    if (error || !file) return retry;
    if (file.size > documentLimit || !await hasPdfHeader(file)) {
      await storage.remove([objectPath]);
      return { error: 'Pilih berkas PDF yang valid dengan ukuran maksimal 6 MiB.' };
    }

    const result = await table.upsert({
      id, owner_id: account.userId, file_name: name.trim(), object_path: objectPath, file_size: file.size, mime_type: pdfType,
    }, { onConflict: 'id', ignoreDuplicates: true });
    if (result.error) return retry;
  }
  revalidatePath(page);
  return { success: true };
}

export async function deleteDocument(id: string) {
  const account = await getAccount();
  if (!account) redirect(signInHref(page));
  if (!uuidPattern.test(id)) redirect(`${page}?berkas=gagal`);

  const table = account.supabase.from('application_documents');
  const { data, error } = await table.select('object_path').eq('owner_id', account.userId).eq('id', id).maybeSingle();
  if (error) redirect(`${page}?berkas=gagal`);
  if (!data) redirect(`${page}?berkas=dihapus`);
  const removed = await account.supabase.storage.from(documentBucket).remove([data.object_path]);
  if (removed.error) redirect(`${page}?berkas=gagal`);
  const result = await table.delete().eq('owner_id', account.userId).eq('id', id);
  redirect(`${page}?berkas=${result.error ? 'gagal' : 'dihapus'}`);
}
