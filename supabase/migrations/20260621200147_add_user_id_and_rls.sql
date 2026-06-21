-- Drop password-based auth (no longer needed)
ALTER TABLE trips ALTER COLUMN password_hash DROP NOT NULL;

-- Add user ownership
ALTER TABLE trips ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id);
ALTER TABLE places ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id);

-- Enable RLS
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE places ENABLE ROW LEVEL SECURITY;

-- Trips policies
DROP POLICY IF EXISTS "trips_read"   ON trips;
DROP POLICY IF EXISTS "trips_insert" ON trips;
DROP POLICY IF EXISTS "trips_update" ON trips;
DROP POLICY IF EXISTS "trips_delete" ON trips;

CREATE POLICY "trips_read"   ON trips FOR SELECT USING (true);
CREATE POLICY "trips_insert" ON trips FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "trips_update" ON trips FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "trips_delete" ON trips FOR DELETE USING (auth.uid() = user_id);

-- Places policies
DROP POLICY IF EXISTS "places_read"   ON places;
DROP POLICY IF EXISTS "places_insert" ON places;
DROP POLICY IF EXISTS "places_update" ON places;
DROP POLICY IF EXISTS "places_delete" ON places;

CREATE POLICY "places_read"   ON places FOR SELECT USING (true);
CREATE POLICY "places_insert" ON places FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "places_update" ON places FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "places_delete" ON places FOR DELETE USING (auth.uid() = user_id);
