CREATE TABLE place_rankings (
  place_id uuid REFERENCES places(id) ON DELETE CASCADE,
  user_id  uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  rank     smallint NOT NULL CHECK (rank IN (1, 2, 3)),
  PRIMARY KEY (place_id, user_id)
);

ALTER TABLE place_rankings ENABLE ROW LEVEL SECURITY;

-- Trip members (owner + collaborators) can read all rankings for their trip's places
CREATE POLICY "rankings_select" ON place_rankings FOR SELECT USING (
  is_trip_member((SELECT trip_id FROM places WHERE id = place_id))
);

-- Logged-in users can insert/update their own ranking if they're a trip member
CREATE POLICY "rankings_insert" ON place_rankings FOR INSERT WITH CHECK (
  auth.uid() = user_id
  AND is_trip_member((SELECT trip_id FROM places WHERE id = place_id))
);

CREATE POLICY "rankings_update" ON place_rankings FOR UPDATE USING (
  auth.uid() = user_id
);

-- Users can delete their own ranking
CREATE POLICY "rankings_delete" ON place_rankings FOR DELETE USING (
  auth.uid() = user_id
);
