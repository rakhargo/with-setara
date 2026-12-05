begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('application-documents', 'application-documents', false, 6291456, array['application/pdf']),
  ('site-photos', 'site-photos', false, 6291456, array['image/jpeg', 'image/png', 'image/webp']);

create policy setara_documents_read on storage.objects for select to authenticated
using (bucket_id = 'application-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy setara_documents_insert on storage.objects for insert to authenticated
with check (bucket_id = 'application-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy setara_documents_delete on storage.objects for delete to authenticated
using (bucket_id = 'application-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy setara_published_photos_read on storage.objects for select to anon, authenticated
using (
  bucket_id = 'site-photos'
  and exists (
    select 1 from public.site_photos
    where site_photos.object_path = objects.name and site_photos.is_published
  )
);

create policy setara_photos_admin_manage on storage.objects for all to authenticated
using (bucket_id = 'site-photos' and (select private.is_admin()))
with check (bucket_id = 'site-photos' and (select private.is_admin()));

commit;
