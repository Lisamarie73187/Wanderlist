-- Optional trip end date, paired with start_date. When both are set, the
-- itinerary day count is derived from the range (end_date - start_date + 1)
-- instead of the max place day.
ALTER TABLE trips ADD COLUMN IF NOT EXISTS end_date date;
