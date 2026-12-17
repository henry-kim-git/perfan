DROP INDEX idx_review_listened_on;

ALTER TABLE review DROP COLUMN listened_on;

CREATE INDEX idx_review_created_at ON review (created_at DESC);
