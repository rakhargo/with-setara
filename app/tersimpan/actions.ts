'use server';

import { redirect } from 'next/navigation';
import { accountDestination, signInHref, uuidPattern } from '@/lib/account-navigation';
import { getJob } from '@/lib/catalog';
import { getAccount } from '@/lib/supabase/account';

export async function saveJob(slug: string) {
  const destination = accountDestination(`/lowongan/${slug}`);
  if (!destination) redirect('/lowongan');
  const account = await getAccount();
  if (!account) redirect(signInHref(destination));

  const { data: job } = await getJob(slug);
  if (!job) redirect(`${destination}?simpanan=gagal`);
  const { error } = await account.supabase.from('saved_jobs').upsert(
    { user_id: account.userId, job_id: job.id },
    { onConflict: 'user_id,job_id', ignoreDuplicates: true },
  );
  redirect(`${destination}?simpanan=${error ? 'gagal' : 'disimpan'}`);
}

export async function removeSavedJob(jobId: string, slug?: string) {
  const destination = (slug && accountDestination(`/lowongan/${slug}`)) || '/tersimpan';
  const account = await getAccount();
  if (!account) redirect(signInHref(destination));
  if (!uuidPattern.test(jobId)) redirect(`${destination}?simpanan=gagal`);

  const { error } = await account.supabase.from('saved_jobs').delete().eq('user_id', account.userId).eq('job_id', jobId);
  redirect(`${destination}?simpanan=${error ? 'gagal' : 'dihapus'}`);
}
