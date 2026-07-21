-- The budget/expenses member list needs the trip owner's email, but auth.users
-- is not readable from the browser under RLS. Denormalize it onto trips, the
-- same way trip_collaborators already stores collaborator emails.

ALTER TABLE trips ADD COLUMN IF NOT EXISTS owner_email text;

-- Backfill existing trips from auth.users.
UPDATE trips t
SET owner_email = u.email
FROM auth.users u
WHERE t.user_id = u.id
  AND t.owner_email IS NULL;

-- Keep it in sync automatically so inserts/ownership changes can't drift.
CREATE OR REPLACE FUNCTION set_trip_owner_email()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF NEW.user_id IS NOT NULL THEN
    SELECT email INTO NEW.owner_email FROM auth.users WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trips_set_owner_email ON trips;
CREATE TRIGGER trips_set_owner_email
  BEFORE INSERT OR UPDATE OF user_id ON trips
  FOR EACH ROW EXECUTE FUNCTION set_trip_owner_email();
