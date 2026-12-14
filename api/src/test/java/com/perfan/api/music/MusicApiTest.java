package com.perfan.api.music;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.perfan.api.PostgresIntegrationTest;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

class MusicApiTest extends PostgresIntegrationTest {

    @Autowired WebApplicationContext context;
    @Autowired ArtistRepository artists;
    @Autowired AlbumRepository albums;
    @Autowired TrackRepository tracks;
    @Autowired ReviewRepository reviews;
    @Autowired PlaylistRepository playlists;
    @Autowired JdbcTemplate jdbc;

    MockMvc mvc;
    Artist artist;
    Album album;
    Track track;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        jdbc.execute("TRUNCATE playlist_item, playlist, review, track, album, artist CASCADE");
        artist = artists.save(new Artist("Radiohead", "artist-sp", null));
        album = albums.save(new Album(artist, "OK Computer", LocalDate.of(1997, 5, 21), "https://img/ok.jpg", "album-sp"));
        track = tracks.save(new Track(artist, album, "Airbag", 1, 284_000, "track-sp"));
    }

    Review albumReview(int rating, LocalDate listenedOn, String... tags) {
        return reviews.save(Review.ofAlbum(album, rating, "앨범 평", tags, listenedOn));
    }

    Review trackReview(int rating, LocalDate listenedOn, String... tags) {
        return reviews.save(Review.ofTrack(track, rating, "곡 평", tags, listenedOn));
    }

    @Test
    void 평론_목록은_들은_날짜_최신순이고_페이지_정보를_담는다() throws Exception {
        Review older = albumReview(7, LocalDate.of(2026, 1, 1));
        Review newer = trackReview(9, LocalDate.of(2026, 3, 1));
        Review middle = albumReview(5, LocalDate.of(2026, 2, 1));

        mvc.perform(get("/api/music/reviews").param("size", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].id").value(contains(newer.getId().intValue(), middle.getId().intValue())))
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.size").value(2))
                .andExpect(jsonPath("$.totalElements").value(3))
                .andExpect(jsonPath("$.totalPages").value(2));

        mvc.perform(get("/api/music/reviews").param("size", "2").param("page", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].id").value(contains(older.getId().intValue())));
    }

    @Test
    void 평론_항목은_별점과_대상_정보를_담는다() throws Exception {
        albumReview(7, LocalDate.of(2026, 1, 1), "grammy-2027");

        mvc.perform(get("/api/music/reviews"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].type").value("album"))
                .andExpect(jsonPath("$.items[0].rating").value(7))
                .andExpect(jsonPath("$.items[0].stars").value(3.5))
                .andExpect(jsonPath("$.items[0].body").value("앨범 평"))
                .andExpect(jsonPath("$.items[0].tags").value(contains("grammy-2027")))
                .andExpect(jsonPath("$.items[0].listenedOn").value("2026-01-01"))
                .andExpect(jsonPath("$.items[0].target.title").value("OK Computer"))
                .andExpect(jsonPath("$.items[0].target.artistName").value("Radiohead"))
                .andExpect(jsonPath("$.items[0].target.coverUrl").value("https://img/ok.jpg"))
                .andExpect(jsonPath("$.items[0].target.spotifyId").value("album-sp"))
                .andExpect(jsonPath("$.items[0].target.albumTitle").value("OK Computer"))
                .andExpect(jsonPath("$.items[0].target.releaseDate").value("1997-05-21"));
    }

    @Test
    void 곡_평론은_소속_앨범의_커버를_쓴다() throws Exception {
        trackReview(8, LocalDate.of(2026, 1, 1));

        mvc.perform(get("/api/music/reviews"))
                .andExpect(jsonPath("$.items[0].type").value("track"))
                .andExpect(jsonPath("$.items[0].target.title").value("Airbag"))
                .andExpect(jsonPath("$.items[0].target.spotifyId").value("track-sp"))
                .andExpect(jsonPath("$.items[0].target.albumTitle").value("OK Computer"))
                .andExpect(jsonPath("$.items[0].target.coverUrl").value("https://img/ok.jpg"));
    }

    @Test
    void 종류와_태그로_평론을_거른다() throws Exception {
        Review grammyAlbum = albumReview(7, LocalDate.of(2026, 1, 1), "grammy-2027");
        Review grammyTrack = trackReview(8, LocalDate.of(2026, 1, 2), "grammy-2027", "rock");
        trackReview(6, LocalDate.of(2026, 1, 3), "rock");

        mvc.perform(get("/api/music/reviews").param("tag", "grammy-2027"))
                .andExpect(jsonPath("$.items[*].id").value(contains(grammyTrack.getId().intValue(), grammyAlbum.getId().intValue())))
                .andExpect(jsonPath("$.totalElements").value(2));

        mvc.perform(get("/api/music/reviews").param("type", "album"))
                .andExpect(jsonPath("$.items[*].id").value(contains(grammyAlbum.getId().intValue())));

        mvc.perform(get("/api/music/reviews").param("type", "track").param("tag", "grammy-2027"))
                .andExpect(jsonPath("$.items[*].id").value(contains(grammyTrack.getId().intValue())));
    }

    @Test
    void 잘못된_목록_파라미터는_400이다() throws Exception {
        mvc.perform(get("/api/music/reviews").param("type", "single")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/music/reviews").param("page", "-1")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/music/reviews").param("size", "0")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/music/reviews").param("size", "51")).andExpect(status().isBadRequest());
    }

    @Test
    void 평론_단건을_조회하고_없으면_404다() throws Exception {
        Review review = trackReview(8, LocalDate.of(2026, 1, 1));

        mvc.perform(get("/api/music/reviews/{id}", review.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(review.getId()))
                .andExpect(jsonPath("$.target.title").value("Airbag"));

        mvc.perform(get("/api/music/reviews/{id}", review.getId() + 1000))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void 플레이리스트_목록은_정렬순서대로_곡_수를_담는다() throws Exception {
        Playlist second = new Playlist("second", "두 번째", "", null, 2);
        second.addItem(track, 1, null);
        playlists.save(second);
        Playlist first = new Playlist("christmas-carols", "캐럴", "겨울", "https://open.spotify.com/playlist/x", 1);
        first.addItem(track, 1, "첫 곡");
        first.addItem(track, 2, "둘째 곡");
        playlists.save(first);

        mvc.perform(get("/api/music/playlists"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].slug").value(contains("christmas-carols", "second")))
                .andExpect(jsonPath("$[0].title").value("캐럴"))
                .andExpect(jsonPath("$[0].description").value("겨울"))
                .andExpect(jsonPath("$[0].spotifyUrl").value("https://open.spotify.com/playlist/x"))
                .andExpect(jsonPath("$[0].trackCount").value(2))
                .andExpect(jsonPath("$[1].trackCount").value(1));
    }

    @Test
    void 플레이리스트_상세는_순서대로_곡을_담고_없으면_404다() throws Exception {
        Track second = tracks.save(new Track(artist, null, "Single", null, null, null));
        Playlist playlist = new Playlist("christmas-carols", "캐럴", "", null, 0);
        playlist.addItem(second, 2, "둘째");
        playlist.addItem(track, 1, "첫째");
        playlists.save(playlist);

        mvc.perform(get("/api/music/playlists/{slug}", "christmas-carols"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("christmas-carols"))
                .andExpect(jsonPath("$.trackCount").value(2))
                .andExpect(jsonPath("$.items", hasSize(2)))
                .andExpect(jsonPath("$.items[*].title").value(contains("Airbag", "Single")))
                .andExpect(jsonPath("$.items[0].position").value(1))
                .andExpect(jsonPath("$.items[0].comment").value("첫째"))
                .andExpect(jsonPath("$.items[0].artistName").value("Radiohead"))
                .andExpect(jsonPath("$.items[0].albumTitle").value("OK Computer"))
                .andExpect(jsonPath("$.items[0].coverUrl").value("https://img/ok.jpg"))
                .andExpect(jsonPath("$.items[0].spotifyId").value("track-sp"))
                .andExpect(jsonPath("$.items[1].coverUrl").doesNotExist());

        mvc.perform(get("/api/music/playlists/{slug}", "missing"))
                .andExpect(status().isNotFound());
    }
}
