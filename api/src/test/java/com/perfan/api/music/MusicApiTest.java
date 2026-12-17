package com.perfan.api.music;

import static org.hamcrest.Matchers.contains;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.perfan.api.PostgresIntegrationTest;
import java.time.LocalDate;
import java.util.Arrays;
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
    @Autowired JdbcTemplate jdbc;

    MockMvc mvc;
    Artist artist;
    Album album;
    Track track;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        jdbc.execute("TRUNCATE review, track, album, artist CASCADE");
        artist = artists.save(new Artist("Radiohead", "3001", null));
        album = albums.save(new Album(artist, "OK Computer", LocalDate.of(1997, 5, 21), "https://img/ok.jpg", "1001"));
        track = tracks.save(new Track(artist, album, "Airbag", 1, 284_000, "2001"));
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
    void 평론_항목은_점수와_대상_정보를_담는다() throws Exception {
        albumReview(7, LocalDate.of(2026, 1, 1), "grammy-2027");

        mvc.perform(get("/api/music/reviews"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].type").value("album"))
                .andExpect(jsonPath("$.items[0].rating").value(7))
                .andExpect(jsonPath("$.items[0].stars").doesNotExist())
                .andExpect(jsonPath("$.items[0].body").value("앨범 평"))
                .andExpect(jsonPath("$.items[0].tags").value(contains("grammy-2027")))
                .andExpect(jsonPath("$.items[0].genres").isEmpty())
                .andExpect(jsonPath("$.items[0].credits").isEmpty())
                .andExpect(jsonPath("$.items[0].listenedOn").value("2026-01-01"))
                .andExpect(jsonPath("$.items[0].target.title").value("OK Computer"))
                .andExpect(jsonPath("$.items[0].target.artistName").value("Radiohead"))
                .andExpect(jsonPath("$.items[0].target.coverUrl").value("https://img/ok.jpg"))
                .andExpect(jsonPath("$.items[0].target.itunesId").value("1001"))
                .andExpect(jsonPath("$.items[0].target.albumTitle").value("OK Computer"))
                .andExpect(jsonPath("$.items[0].target.releaseDate").value("1997-05-21"));
    }

    @Test
    void 곡_평론은_소속_앨범의_커버를_쓴다() throws Exception {
        trackReview(8, LocalDate.of(2026, 1, 1));

        mvc.perform(get("/api/music/reviews"))
                .andExpect(jsonPath("$.items[0].type").value("track"))
                .andExpect(jsonPath("$.items[0].target.title").value("Airbag"))
                .andExpect(jsonPath("$.items[0].target.itunesId").value("2001"))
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

    Review releasedAlbumReview(String title, LocalDate releaseDate, int rating) {
        Album released = albums.save(new Album(artist, title, releaseDate, null, null));
        return reviews.save(Review.ofAlbum(released, rating, "평", new String[0], LocalDate.of(2026, 1, 1)));
    }

    void expectOrder(String sort, Review... expected) throws Exception {
        Integer[] ids = Arrays.stream(expected).map(review -> review.getId().intValue()).toArray(Integer[]::new);
        mvc.perform(get("/api/music/reviews").param("sort", sort))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].id").value(contains(ids)));
    }

    @Test
    void 정렬_기준에_따라_순서가_바뀐다() throws Exception {
        Review undated = releasedAlbumReview("Bends", null, 10);
        Review older = releasedAlbumReview("Pablo Honey", LocalDate.of(1993, 2, 22), 4);
        Review newer = releasedAlbumReview("Kid A", LocalDate.of(2000, 10, 2), 8);

        expectOrder("rating-desc", undated, newer, older);
        expectOrder("rating-asc", older, newer, undated);
        expectOrder("released", newer, older, undated);
        expectOrder("title", undated, newer, older);
        expectOrder("listened", newer, older, undated);
    }

    @Test
    void 검색어는_제목_아티스트_앨범명에서_대소문자_구분_없이_찾는다() throws Exception {
        Review albumHit = albumReview(7, LocalDate.of(2026, 1, 1));
        Review trackHit = trackReview(8, LocalDate.of(2026, 1, 2));

        mvc.perform(get("/api/music/reviews").param("q", "airb"))
                .andExpect(jsonPath("$.items[*].id").value(contains(trackHit.getId().intValue())));
        mvc.perform(get("/api/music/reviews").param("q", "  ok COMPUTER "))
                .andExpect(jsonPath("$.items[*].id").value(contains(trackHit.getId().intValue(), albumHit.getId().intValue())));
        mvc.perform(get("/api/music/reviews").param("q", "radio").param("type", "album"))
                .andExpect(jsonPath("$.items[*].id").value(contains(albumHit.getId().intValue())))
                .andExpect(jsonPath("$.totalElements").value(1));
        mvc.perform(get("/api/music/reviews").param("q", "   "))
                .andExpect(jsonPath("$.totalElements").value(2));
    }

    @Test
    void 검색어의_와일드카드_문자는_글자_그대로_찾는다() throws Exception {
        albumReview(7, LocalDate.of(2026, 1, 1));
        Review percent = releasedAlbumReview("100% Pure", null, 6);

        mvc.perform(get("/api/music/reviews").param("q", "%"))
                .andExpect(jsonPath("$.items[*].id").value(contains(percent.getId().intValue())));
        mvc.perform(get("/api/music/reviews").param("q", "_"))
                .andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/music/reviews").param("q", "\\"))
                .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void 발매연도로_거르고_다른_조건과_함께_쓴다() throws Exception {
        albumReview(7, LocalDate.of(2026, 1, 1));
        Review track1997 = trackReview(8, LocalDate.of(2026, 1, 2));
        releasedAlbumReview("Kid A", LocalDate.of(2000, 10, 2), 8);

        mvc.perform(get("/api/music/reviews").param("year", "1997"))
                .andExpect(jsonPath("$.totalElements").value(2));
        mvc.perform(get("/api/music/reviews").param("year", "1997").param("type", "track"))
                .andExpect(jsonPath("$.items[*].id").value(contains(track1997.getId().intValue())));
    }

    @Test
    void 발매연도_목록은_중복_없이_최신순이다() throws Exception {
        albumReview(7, LocalDate.of(2026, 1, 1));
        trackReview(8, LocalDate.of(2026, 1, 2));
        releasedAlbumReview("Kid A", LocalDate.of(2000, 10, 2), 8);
        releasedAlbumReview("Bends", null, 9);

        mvc.perform(get("/api/music/release-years"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").value(contains(2000, 1997)));
    }

    @Test
    void 잘못된_정렬_연도_검색어는_400이다() throws Exception {
        mvc.perform(get("/api/music/reviews").param("sort", "popular")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/music/reviews").param("year", "1899")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/music/reviews").param("year", "2101")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/music/reviews").param("year", "abc")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/music/reviews").param("q", "a".repeat(101))).andExpect(status().isBadRequest());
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

    Review otherArtistReview(String title, int rating, String... tags) {
        Artist other = artists.save(new Artist(title + " artist", null, null));
        Album released = albums.save(new Album(other, title, null, null, null));
        return reviews.save(Review.ofAlbum(released, rating, "평", tags, LocalDate.of(2026, 1, 1)));
    }

    @Test
    void 추천은_같은_아티스트_겹치는_태그_고득점_순이고_자기_자신은_뺀다() throws Exception {
        Review current = albumReview(7, LocalDate.of(2026, 1, 1), "rock", "night");
        Review highRated = otherArtistReview("High", 10);
        Review oneTag = otherArtistReview("OneTag", 9, "rock");
        Review twoTags = otherArtistReview("TwoTags", 2, "night", "rock");
        Review sameArtist = trackReview(1, LocalDate.of(2026, 1, 1));
        Review lowRated = otherArtistReview("Low", 3);

        mvc.perform(get("/api/music/reviews/{id}/related", current.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id").value(contains(
                        sameArtist.getId().intValue(),
                        twoTags.getId().intValue(),
                        oneTag.getId().intValue(),
                        highRated.getId().intValue(),
                        lowRated.getId().intValue())))
                .andExpect(jsonPath("$[0].target.title").value("Airbag"))
                .andExpect(jsonPath("$[0].genres").isEmpty())
                .andExpect(jsonPath("$[0].credits").isEmpty());

        mvc.perform(get("/api/music/reviews/{id}/related", current.getId()).param("size", "2"))
                .andExpect(jsonPath("$[*].id").value(contains(sameArtist.getId().intValue(), twoTags.getId().intValue())));
    }

    @Test
    void 추천은_없는_평론이면_404고_잘못된_크기는_400이다() throws Exception {
        Review current = albumReview(7, LocalDate.of(2026, 1, 1));

        mvc.perform(get("/api/music/reviews/{id}/related", current.getId() + 1000))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
        mvc.perform(get("/api/music/reviews/{id}/related", current.getId()).param("size", "0"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/music/reviews/{id}/related", current.getId()).param("size", "25"))
                .andExpect(status().isBadRequest());
    }
}
