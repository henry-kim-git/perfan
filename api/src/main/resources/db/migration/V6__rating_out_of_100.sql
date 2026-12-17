ALTER TABLE review DROP CONSTRAINT ck_review_rating_range;
UPDATE review SET rating = rating * 10;
ALTER TABLE review ADD CONSTRAINT ck_review_rating_range CHECK (rating BETWEEN 0 AND 100);
