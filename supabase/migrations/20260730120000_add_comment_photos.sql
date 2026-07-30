-- Photo attachment for place comments, stored in Supabase Storage.
-- Objects are keyed as `${tripId}/${commentId}-${filename}` so RLS can scope
-- access by trip membership using the same is_trip_member() helper as other
-- trip-scoped tables.
ALTER TABLE place_comments ADD COLUMN IF NOT EXISTS photo_url text;

INSERT INTO storage.buckets (id, name, public)
VALUES ('comment-photos', 'comment-photos', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "comment_photos_select" ON storage.objects FOR SELECT
  USING (bucket_id = 'comment-photos');

CREATE POLICY "comment_photos_insert" ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'comment-photos'
    AND is_trip_member((split_part(name, '/', 1))::uuid)
  );

CREATE POLICY "comment_photos_delete" ON storage.objects FOR DELETE
  USING (
    bucket_id = 'comment-photos'
    AND owner = auth.uid()
  );
