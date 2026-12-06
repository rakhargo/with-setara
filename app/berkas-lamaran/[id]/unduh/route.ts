import { uuidPattern } from '@/lib/account-navigation';
import { documentBucket, pdfType } from '@/lib/application-documents';
import { getAccount } from '@/lib/supabase/account';

export async function GET(_request: Request, { params }: RouteContext<'/berkas-lamaran/[id]/unduh'>) {
  const { id } = await params;
  const account = await getAccount();
  const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
  const missing = () => new Response('Berkas tidak ditemukan.', { status: 404, headers });
  if (!account || !uuidPattern.test(id)) return missing();

  const { data, error } = await account.supabase.from('application_documents')
    .select('object_path,file_name').eq('owner_id', account.userId).eq('id', id).maybeSingle();
  if (error) return new Response('Berkas belum bisa diunduh. Coba lagi.', { status: 503, headers });
  if (!data) return missing();
  const file = await account.supabase.storage.from(documentBucket).download(data.object_path, {}, { cache: 'no-store' }).asStream();
  if (file.error || !file.data) return new Response('Berkas belum bisa diunduh. Coba lagi.', { status: 503, headers });
  const filename = encodeURIComponent(data.file_name).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16)}`);
  return new Response(file.data, {
    headers: {
      ...headers,
      'Content-Type': pdfType,
      'Content-Disposition': `attachment; filename="berkas-lamaran.pdf"; filename*=UTF-8''${filename}`,
    },
  });
}
