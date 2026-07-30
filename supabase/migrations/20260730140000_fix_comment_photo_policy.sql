-- Defensively schema-qualify is_trip_member() in the storage policy: RLS
-- checks on storage.objects may not resolve an unqualified public-schema
-- function depending on search_path, causing inserts to fail closed.
DROP POLICY IF EXISTS "comment_photos_insert" ON storage.objects;
CREATE POLICY "comment_photos_insert" ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'comment-photos'
    AND public.is_trip_member((split_part(name, '/', 1))::uuid)
  );
