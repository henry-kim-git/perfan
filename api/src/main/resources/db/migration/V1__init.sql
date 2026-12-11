CREATE TABLE post_visibility (
    slug         VARCHAR(200) PRIMARY KEY,
    visible      BOOLEAN      NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE artist (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name       VARCHAR(200) NOT NULL,
    spotify_id VARCHAR(64)  UNIQUE,
    image_url  VARCHAR(500),
    created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE album (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    artist_id    BIGINT       NOT NULL REFERENCES artist (id),
    title        VARCHAR(300) NOT NULL,
    release_date DATE,
    cover_url    VARCHAR(500),
    spotify_id   VARCHAR(64)  UNIQUE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_album_artist_id ON album (artist_id);

CREATE TABLE track (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    artist_id   BIGINT       NOT NULL REFERENCES artist (id),
    album_id    BIGINT       REFERENCES album (id),
    title       VARCHAR(300) NOT NULL,
    track_no    INTEGER,
    duration_ms INTEGER,
    spotify_id  VARCHAR(64)  UNIQUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_track_artist_id ON track (artist_id);
CREATE INDEX idx_track_album_id ON track (album_id);

CREATE TABLE review (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    album_id    BIGINT      REFERENCES album (id),
    track_id    BIGINT      REFERENCES track (id),
    rating      SMALLINT    NOT NULL,
    body        TEXT        NOT NULL DEFAULT '',
    tags        TEXT[]      NOT NULL DEFAULT '{}',
    listened_on DATE        NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_review_target_xor CHECK (num_nonnulls(album_id, track_id) = 1),
    CONSTRAINT ck_review_rating_range CHECK (rating BETWEEN 1 AND 10)
);
CREATE INDEX idx_review_listened_on ON review (listened_on DESC);
CREATE INDEX idx_review_tags ON review USING GIN (tags);
CREATE INDEX idx_review_album_id ON review (album_id);
CREATE INDEX idx_review_track_id ON review (track_id);

CREATE TABLE playlist (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug        VARCHAR(100) NOT NULL UNIQUE,
    title       VARCHAR(200) NOT NULL,
    description TEXT         NOT NULL DEFAULT '',
    spotify_url VARCHAR(500),
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE playlist_item (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    playlist_id BIGINT       NOT NULL REFERENCES playlist (id) ON DELETE CASCADE,
    track_id    BIGINT       NOT NULL REFERENCES track (id),
    position    INTEGER      NOT NULL,
    comment     VARCHAR(500),
    CONSTRAINT uq_playlist_item_position UNIQUE (playlist_id, position) DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX idx_playlist_item_track_id ON playlist_item (track_id);
