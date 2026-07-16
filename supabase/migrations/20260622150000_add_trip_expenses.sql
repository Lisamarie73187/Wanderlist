CREATE TABLE trip_expenses (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id     uuid REFERENCES trips(id) ON DELETE CASCADE,
  place_id    uuid REFERENCES places(id) ON DELETE SET NULL,
  paid_by     uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  amount      numeric(10,2) NOT NULL CHECK (amount > 0),
  description text NOT NULL,
  split_with  uuid[] NOT NULL,
  created_at  timestamptz DEFAULT now()
);
ALTER TABLE trip_expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "expenses_select" ON trip_expenses FOR SELECT USING (is_trip_member(trip_id));
CREATE POLICY "expenses_insert" ON trip_expenses FOR INSERT WITH CHECK (auth.uid() = paid_by AND is_trip_member(trip_id));
CREATE POLICY "expenses_update" ON trip_expenses FOR UPDATE USING (auth.uid() = paid_by) WITH CHECK (auth.uid() = paid_by);
CREATE POLICY "expenses_delete" ON trip_expenses FOR DELETE USING (auth.uid() = paid_by);
