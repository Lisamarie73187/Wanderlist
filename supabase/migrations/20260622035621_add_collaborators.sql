-- Collaborators table
CREATE TABLE trip_collaborators (
  trip_id uuid REFERENCES trips(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  email   text,
  PRIMARY KEY (trip_id, user_id)
);

ALTER TABLE trip_collaborators ENABLE ROW LEVEL SECURITY;

CREATE POLICY "collab_select" ON trip_collaborators FOR SELECT USING (
  auth.uid() = user_id
  OR auth.uid() = (SELECT user_id FROM trips WHERE id = trip_id)
);
CREATE POLICY "collab_insert" ON trip_collaborators FOR INSERT WITH CHECK (
  auth.uid() = (SELECT user_id FROM trips WHERE id = trip_id)
);
CREATE POLICY "collab_delete" ON trip_collaborators FOR DELETE USING (
  auth.uid() = user_id
  OR auth.uid() = (SELECT user_id FROM trips WHERE id = trip_id)
);

-- Fix places write policies: gate on trip membership, not place user_id
DROP POLICY IF EXISTS "places_insert" ON places;
DROP POLICY IF EXISTS "places_update" ON places;
DROP POLICY IF EXISTS "places_delete" ON places;

CREATE OR REPLACE FUNCTION is_trip_member(p_trip_id uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM trips WHERE id = p_trip_id AND user_id = auth.uid())
      OR EXISTS (SELECT 1 FROM trip_collaborators WHERE trip_id = p_trip_id AND user_id = auth.uid());
$$;

CREATE POLICY "places_insert" ON places FOR INSERT WITH CHECK (is_trip_member(trip_id));
CREATE POLICY "places_update" ON places FOR UPDATE USING (is_trip_member(trip_id));
CREATE POLICY "places_delete" ON places FOR DELETE USING (is_trip_member(trip_id));
