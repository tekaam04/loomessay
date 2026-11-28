-- Written with Claude Code
-- Storage for uploaded story pictures (BUILD_GUIDE sections 3 and 13).
-- Private bucket; each user reads and writes only their own folder:
--   story-pictures/<auth.uid()>/<file>
-- The app shows pictures through signed URLs (src/lib/storage.ts).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('story-pictures', 'story-pictures', false, 5242880,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "read own story pictures" on storage.objects
  for select to authenticated
  using (bucket_id = 'story-pictures' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "upload own story pictures" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'story-pictures' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "replace own story pictures" on storage.objects
  for update to authenticated
  using (bucket_id = 'story-pictures' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'story-pictures' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "delete own story pictures" on storage.objects
  for delete to authenticated
  using (bucket_id = 'story-pictures' and (storage.foldername(name))[1] = (select auth.uid())::text);
