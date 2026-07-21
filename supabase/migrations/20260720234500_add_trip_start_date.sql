-- Optional trip start date. Day N in the itinerary maps to start_date + (N - 1),
-- so the UI can show weekday/date labels. Null means no dates are shown.
ALTER TABLE trips ADD COLUMN IF NOT EXISTS start_date date;
