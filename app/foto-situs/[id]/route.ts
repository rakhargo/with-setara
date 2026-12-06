import { uuidPattern } from '@/lib/account-navigation';
import { createCatalogClient } from '@/lib/catalog';
import { photoBucket, photoMimeTypes } from '@/lib/site-photos';
import { getAdminAccess } from '@/lib/supabase/admin';

export async function GET(request: Request, { params }: RouteContext<'/foto-situs/[id]'>) {
  const { id } = await params;
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  const missing = () => new Response(null, { status: 404, headers });
  if (!uuidPattern.test(id)) return missing();
  const preview = new URL(request.url).searchParams.get('pratinjau') === '1';
  const access = preview ? await getAdminAccess() : null;
  if (preview && access?.status !== 'allowed') return missing();
  const client = access?.status === 'allowed' ? access.supabase : createCatalogClient();
  if (!client) return missing();
  let query = client.from('site_photos').select('object_path').eq('id', id);
  if (!preview) query = query.eq('is_published', true);
  const { data } = await query.maybeSingle();
  if (!data) return missing();
  const extension = data.object_path.split('.').pop()?.toLowerCase() ?? '';
  if (!Object.hasOwn(photoMimeTypes, extension)) return missing();
  const file = await client.storage.from(photoBucket).download(data.object_path, {}, { cache: 'no-store' }).asStream();
  if (file.error || !file.data) return missing();
  return new Response(file.data, { headers: { ...headers, 'Content-Type': photoMimeTypes[extension as keyof typeof photoMimeTypes] } });
}
