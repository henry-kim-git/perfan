ALTER TABLE review ADD CONSTRAINT uq_review_album UNIQUE (album_id);
ALTER TABLE review ADD CONSTRAINT uq_review_track UNIQUE (track_id);
DROP INDEX idx_review_album_id;
DROP INDEX idx_review_track_id;

CREATE UNIQUE INDEX uq_artist_name_without_itunes ON artist (lower(name)) WHERE itunes_id IS NULL;
CREATE UNIQUE INDEX uq_album_title_without_itunes ON album (artist_id, lower(title)) WHERE itunes_id IS NULL;
CREATE UNIQUE INDEX uq_track_title_without_itunes ON track (artist_id, album_id, lower(title))
    NULLS NOT DISTINCT WHERE itunes_id IS NULL;
