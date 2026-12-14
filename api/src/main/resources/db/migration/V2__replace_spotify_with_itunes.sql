ALTER TABLE artist RENAME COLUMN spotify_id TO itunes_id;
ALTER TABLE artist RENAME CONSTRAINT artist_spotify_id_key TO uq_artist_itunes_id;

ALTER TABLE album RENAME COLUMN spotify_id TO itunes_id;
ALTER TABLE album RENAME CONSTRAINT album_spotify_id_key TO uq_album_itunes_id;

ALTER TABLE track RENAME COLUMN spotify_id TO itunes_id;
ALTER TABLE track RENAME CONSTRAINT track_spotify_id_key TO uq_track_itunes_id;
