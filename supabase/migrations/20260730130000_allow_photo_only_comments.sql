-- Photo-only comments should be allowed (no caption required), so the body
-- can be empty as long as a photo is attached. Relax the non-empty check;
-- NOT NULL stays since the column is always sent as at least an empty string.
ALTER TABLE place_comments DROP CONSTRAINT IF EXISTS place_comments_body_check;
ALTER TABLE place_comments ADD CONSTRAINT place_comments_body_check
  CHECK (char_length(trim(body)) > 0 OR photo_url IS NOT NULL);
