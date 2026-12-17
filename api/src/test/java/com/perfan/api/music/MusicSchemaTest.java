package com.perfan.api.music;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.perfan.api.PostgresIntegrationTest;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;

class MusicSchemaTest extends PostgresIntegrationTest {

    @Autowired ArtistRepository artists;
    @Autowired AlbumRepository albums;
    @Autowired TrackRepository tracks;
    @Autowired ReviewRepository reviews;
    @Autowired JdbcTemplate jdbc;

    private Album newAlbum() {
        Artist artist = artists.save(new Artist("artist-" + UUID.randomUUID(), null, null));
        return albums.save(new Album(artist, "album", LocalDate.of(2026, 1, 1), null, null));
    }

    private Track newTrack() {
        Album album = newAlbum();
        return tracks.save(new Track(album.getArtist(), album, "track", 1, 200_000, null));
    }

    @Test
    void 앨범_평론을_저장하고_태그로_조회한다() {
        Album album = newAlbum();
        String tag = "tag-" + UUID.randomUUID();
        Review saved = reviews.save(Review.ofAlbum(album, 9, "좋다", new String[] {tag, "grammy-2027"}, LocalDate.of(2026, 12, 11)));

        Review found = reviews.findById(saved.getId()).orElseThrow();
        assertThat(found.getTags()).containsExactly(tag, "grammy-2027");
        assertThat(found.getCreatedAt()).isNotNull();
        Integer count = jdbc.queryForObject("select count(*) from review where tags @> array[?]::text[]", Integer.class, tag);
        assertThat(count).isEqualTo(1);
    }

    @Test
    void 평점_범위를_벗어나면_거부된다() {
        Album album = newAlbum();
        assertThatThrownBy(() -> reviews.saveAndFlush(Review.ofAlbum(album, -1, "", new String[0], LocalDate.now())))
                .isInstanceOf(DataIntegrityViolationException.class);
        assertThatThrownBy(() -> reviews.saveAndFlush(Review.ofAlbum(album, 101, "", new String[0], LocalDate.now())))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void 앨범과_곡을_동시에_지정하거나_둘_다_비우면_거부된다() {
        Track track = newTrack();
        assertThatThrownBy(() -> jdbc.update(
                "insert into review (album_id, track_id, rating, listened_on) values (?, ?, 5, now())",
                track.getAlbum().getId(), track.getId()))
                .isInstanceOf(DataIntegrityViolationException.class);
        assertThatThrownBy(() -> jdbc.update("insert into review (rating, listened_on) values (5, now())"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void 참조중인_앨범은_삭제할_수_없다() {
        Album album = newAlbum();
        reviews.save(Review.ofAlbum(album, 7, "", new String[0], LocalDate.now()));
        assertThatThrownBy(() -> jdbc.update("delete from album where id = ?", album.getId()))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}
