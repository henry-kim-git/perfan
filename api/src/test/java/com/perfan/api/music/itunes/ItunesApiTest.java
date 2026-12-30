package com.perfan.api.music.itunes;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.SoftAssertions.assertSoftly;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.perfan.api.PostgresIntegrationTest;
import com.perfan.api.auth.AuthCookies;
import com.perfan.api.auth.JwtTokenProvider;
import com.perfan.api.music.MusicCatalog;
import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;
import jakarta.persistence.EntityManagerFactory;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.IntStream;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.context.WebApplicationContext;

@TestPropertySource(properties = {
        "app.auth.admin-email=admin@example.com",
        "spring.jpa.properties.hibernate.generate_statistics=true"
})
class ItunesApiTest extends PostgresIntegrationTest {

    @Autowired
    WebApplicationContext context;
    @Autowired
    JwtTokenProvider tokenProvider;
    @Autowired
    MusicCatalog catalog;
    @Autowired
    TransactionTemplate transaction;
    @Autowired
    JdbcTemplate jdbc;
    @Autowired
    EntityManagerFactory entityManagerFactory;
    @MockitoBean
    ItunesClient itunes;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        jdbc.execute("TRUNCATE review, track, album, artist CASCADE");
    }

    ResultActions searchAsAdmin(String type, String query) throws Exception {
        return mvc.perform(get("/api/admin/itunes/search")
                .param("type", type)
                .param("q", query)
                .cookie(new Cookie(AuthCookies.NAME, tokenProvider.issue("admin@example.com"))));
    }

    static ItunesSearchResult found() {
        return new ItunesSearchResult(
                new ArtistRequest("IU", "100", null),
                new AlbumRequest("Palette", LocalDate.of(2017, 4, 21), "https://img/itunes", "200"),
                new TrackRequest("Through the Night", 9, 253000, "300"),
                "K-Pop");
    }

    static ItunesSearchResult numbered(int number) {
        return new ItunesSearchResult(
                new ArtistRequest("artist " + number, "1" + number, null),
                new AlbumRequest("album " + number, null, null, "2" + number),
                new TrackRequest("track " + number, 1, 200000, "3" + number),
                "K-Pop");
    }

    long queriesToSearch(List<ItunesSearchResult> results) throws Exception {
        when(itunes.search(ItunesSearchType.TRACK, "night")).thenReturn(results);
        Statistics statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
        statistics.clear();
        searchAsAdmin("track", "night").andExpect(status().isOk());
        return statistics.getPrepareStatementCount();
    }

    @Test
    void 저장한_곡을_검색할_때_나가는_쿼리_수() throws Exception {
        List<ItunesSearchResult> saved = IntStream.range(0, 10).mapToObj(number -> numbered(number)).toList();
        transaction.executeWithoutResult(
                tx -> saved.forEach(result -> catalog.upsertTrack(result.artist(), result.album(), result.track())));

        long one = queriesToSearch(saved.subList(0, 1));
        long ten = queriesToSearch(saved);

        assertSoftly(softly -> {
            softly.assertThat(one).as("결과 1건").isEqualTo(3);
            softly.assertThat(ten).as("결과 10건").isEqualTo(3);
        });
    }

    @Test
    void 저장한_적이_없는_검색_결과도_건수와_무관하게_쿼리_수가_같다() throws Exception {
        List<ItunesSearchResult> unsaved = IntStream.range(0, 10).mapToObj(number -> numbered(number)).toList();

        long one = queriesToSearch(unsaved.subList(0, 1));
        long ten = queriesToSearch(unsaved);

        assertThat(ten).isEqualTo(one);
    }

    @Test
    void 검색_결과에_아티스트_ID가_없는_저장한_곡도_건수와_무관하게_쿼리_수가_같다() throws Exception {
        List<ItunesSearchResult> saved = IntStream.range(0, 10).mapToObj(number -> numbered(number)).toList();
        transaction.executeWithoutResult(tx -> saved.forEach(result ->
                catalog.upsertTrack(result.artist(), result.album(), result.track())));
        List<ItunesSearchResult> collaborations = saved.stream()
                .map(result -> new ItunesSearchResult(
                        new ArtistRequest("artist & friend", null, null), null, result.track(), result.genre()))
                .toList();

        long one = queriesToSearch(collaborations.subList(0, 1));
        long ten = queriesToSearch(collaborations);

        assertThat(ten).isEqualTo(one);
    }

    @Test
    void 검색_결과에_아티스트_ID가_없는_저장한_앨범도_건수와_무관하게_쿼리_수가_같다() throws Exception {
        List<ItunesSearchResult> saved = IntStream.range(0, 10).mapToObj(number -> numbered(number)).toList();
        transaction.executeWithoutResult(tx -> saved.forEach(result ->
                catalog.upsertAlbum(result.artist(), result.album())));
        List<ItunesSearchResult> collaborations = saved.stream()
                .map(result -> new ItunesSearchResult(
                        new ArtistRequest("artist & friend", null, null), result.album(), null, result.genre()))
                .toList();

        long one = queriesToSearch(collaborations.subList(0, 1));
        long ten = queriesToSearch(collaborations);

        assertThat(ten).isEqualTo(one);
    }

    @Test
    void 관리자가_아니면_검색을_막는다() throws Exception {
        mvc.perform(get("/api/admin/itunes/search").param("type", "album").param("q", "a"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void 검색어가_비었거나_타입이_잘못되면_400() throws Exception {
        searchAsAdmin("album", " ").andExpect(status().isBadRequest());
        searchAsAdmin("artist", "a").andExpect(status().isBadRequest());
    }

    @Test
    void 저장한_적이_없으면_검색_결과를_그대로_돌려준다() throws Exception {
        when(itunes.search(ItunesSearchType.TRACK, "night")).thenReturn(List.of(found()));

        searchAsAdmin("track", "night")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].artist.name").value("IU"))
                .andExpect(jsonPath("$[0].track.title").value("Through the Night"));
    }

    @Test
    void 저장한_곡은_고쳐_둔_값으로_돌려준다() throws Exception {
        transaction.executeWithoutResult(tx -> catalog.upsertTrack(
                new ArtistRequest("아이유", "100", null),
                new AlbumRequest("팔레트", LocalDate.of(2017, 4, 21), "https://img/saved", "200"),
                new TrackRequest("밤편지", 9, 253000, "300")));
        when(itunes.search(ItunesSearchType.TRACK, "night")).thenReturn(List.of(found()));

        searchAsAdmin("track", "night")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].genre").value("K-Pop"))
                .andExpect(jsonPath("$[0].artist.name").value("아이유"))
                .andExpect(jsonPath("$[0].album.title").value("팔레트"))
                .andExpect(jsonPath("$[0].album.coverUrl").value("https://img/saved"))
                .andExpect(jsonPath("$[0].track.title").value("밤편지"))
                .andExpect(jsonPath("$[0].track.itunesId").value("300"));
    }

    @Test
    void 검색_결과에_아티스트_ID가_없으면_저장한_곡의_아티스트를_쓴다() throws Exception {
        transaction.executeWithoutResult(tx -> catalog.upsertTrack(
                new ArtistRequest("아이유", "100", null),
                null,
                new TrackRequest("밤편지", 9, 253000, "300")));
        when(itunes.search(ItunesSearchType.TRACK, "night")).thenReturn(List.of(new ItunesSearchResult(
                new ArtistRequest("IU & Friend", null, null), found().album(), found().track(), found().genre())));

        searchAsAdmin("track", "night")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].artist.name").value("아이유"))
                .andExpect(jsonPath("$[0].artist.itunesId").value("100"));
    }

    @Test
    void 저장해_둔_값이_비어_있으면_검색_결과로_채운다() throws Exception {
        transaction.executeWithoutResult(tx -> catalog.upsertTrack(
                new ArtistRequest("아이유", "100", null),
                new AlbumRequest("팔레트", null, null, "200"),
                new TrackRequest("밤편지", null, null, "300")));
        when(itunes.search(ItunesSearchType.TRACK, "night")).thenReturn(List.of(found()));

        searchAsAdmin("track", "night")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].album.title").value("팔레트"))
                .andExpect(jsonPath("$[0].album.releaseDate").value("2017-04-21"))
                .andExpect(jsonPath("$[0].album.coverUrl").value("https://img/itunes"))
                .andExpect(jsonPath("$[0].track.trackNo").value(9))
                .andExpect(jsonPath("$[0].track.durationMs").value(253000));
    }
}
