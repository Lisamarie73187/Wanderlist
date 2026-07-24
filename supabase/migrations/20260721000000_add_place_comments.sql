CREATE TABLE place_comments (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id    uuid REFERENCES trips(id) ON DELETE CASCADE,
  place_id   uuid REFERENCES places(id) ON DELETE CASCADE,
  author_id  uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  body       text NOT NULL CHECK (char_length(trim(body)) > 0),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE place_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "comments_select" ON place_comments FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "comments_insert" ON place_comments FOR INSERT WITH CHECK (auth.uid() = author_id AND is_trip_member(trip_id));
CREATE POLICY "comments_update" ON place_comments FOR UPDATE USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);
CREATE POLICY "comments_delete" ON place_comments FOR DELETE USING (auth.uid() = author_id);
