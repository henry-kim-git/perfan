package com.perfan.api.music;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.perfan.api.PostgresIntegrationTest;
import com.perfan.api.auth.AuthCookies;
import com.perfan.api.auth.JwtTokenProvider;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@TestPropertySource(properties = "app.auth.admin-email=admin@example.com")
class MusicAdminApiTest extends PostgresIntegrationTest {

    static final String ALBUM_REVIEW = """
            {"artist": {"name": "Radiohead", "itunesId": "100"},
             "album": {"title": "OK Computer", "releaseDate": "1997-05-21", "coverUrl": "https://img/ok.jpg", "itunesId": "200"},
             "rating": 9, "body": "명반", "tags": ["grammy-2027"], "listenedOn": "2026-12-01"}
            """;

    static final String TRACK_REVIEW = """
            {"artist": {"name": "Radiohead", "itunesId": "100"},
             "album": {"title": "OK Computer", "itunesId": "200"},
             "track": {"title": "Airbag", "trackNo": 1, "itunesId": "300"},
             "rating": 8, "body": "", "tags": [], "listenedOn": "2026-12-02"}
            """;

    static final String MANUAL_ITEM = """
            [{"artist": {"name": "Indie"}, "track": {"title": "Demo Song", "trackNo": 3}}]
            """;

    @Autowired WebApplicationContext context;
    @Autowired JwtTokenProvider tokenProvider;
    @Autowired JdbcTemplate jdbc;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        jdbc.execute("TRUNCATE playlist_item, playlist, review, track, album, artist CASCADE");
    }

    ResultActions asAdmin(MockHttpServletRequestBuilder request, String body) throws Exception {
        return mvc.perform(request
                .cookie(new Cookie(AuthCookies.NAME, tokenProvider.issue("admin@example.com")))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    ResultActions asAdmin(MockHttpServletRequestBuilder request) throws Exception {
        return asAdmin(request, "");
    }

    long createReview(String body) throws Exception {
        String response = asAdmin(post("/api/admin/music/reviews"), body)
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(response, "$.id")).longValue();
    }

    int count(String table) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM " + table, Integer.class);
    }

    @Test
    void 관리자가_아니면_쓰기를_막는다() throws Exception {
        mvc.perform(post("/api/admin/music/reviews").contentType(MediaType.APPLICATION_JSON).content(ALBUM_REVIEW))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/admin/music/reviews")
                        .cookie(new Cookie(AuthCookies.NAME, tokenProvider.issue("visitor@example.com")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(ALBUM_REVIEW))
                .andExpect(status().isUnauthorized());
        assertThat(count("review")).isZero();
    }

    @Test
    void 앨범_평론을_만들면_대상을_함께_저장한다() throws Exception {
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value("album"))
                .andExpect(jsonPath("$.stars").value(4.5))
                .andExpect(jsonPath("$.tags").value(contains("grammy-2027")))
                .andExpect(jsonPath("$.target.title").value("OK Computer"))
                .andExpect(jsonPath("$.target.artistName").value("Radiohead"))
                .andExpect(jsonPath("$.target.releaseDate").value("1997-05-21"));
    }

    @Test
    void 같은_itunesId는_아티스트와_앨범을_재사용한다() throws Exception {
        createReview(ALBUM_REVIEW);
        asAdmin(post("/api/admin/music/reviews"), TRACK_REVIEW)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value("track"))
                .andExpect(jsonPath("$.target.title").value("Airbag"))
                .andExpect(jsonPath("$.target.coverUrl").value("https://img/ok.jpg"));

        assertThat(count("artist")).isEqualTo(1);
        assertThat(count("album")).isEqualTo(1);
        assertThat(count("track")).isEqualTo(1);
    }

    @Test
    void itunesId가_없으면_새로_만든다() throws Exception {
        String withoutSpotify = """
                {"artist": {"name": "Indie"}, "album": {"title": "Demo"},
                 "rating": 6, "body": "", "tags": [], "listenedOn": "2026-12-01"}
                """;
        createReview(withoutSpotify);
        createReview(withoutSpotify);

        assertThat(count("artist")).isEqualTo(2);
        assertThat(count("album")).isEqualTo(2);
    }

    @Test
    void 잘못된_평론_요청은_400이다() throws Exception {
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW.replace("\"rating\": 9", "\"rating\": 11"))
                .andExpect(status().isBadRequest());
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW.replace("grammy-2027", "Grammy 2027"))
                .andExpect(status().isBadRequest());
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW.replace("\"listenedOn\": \"2026-12-01\"", "\"listenedOn\": null"))
                .andExpect(status().isBadRequest());
        asAdmin(post("/api/admin/music/reviews"), """
                {"artist": {"name": "Radiohead"}, "rating": 9, "body": "", "tags": [], "listenedOn": "2026-12-01"}
                """)
                .andExpect(status().isBadRequest());
        assertThat(count("review")).isZero();
    }

    @Test
    void 평론을_수정하고_삭제한다() throws Exception {
        long id = createReview(ALBUM_REVIEW);

        asAdmin(put("/api/admin/music/reviews/{id}", id), """
                {"rating": 4, "body": "다시 들으니 별로", "tags": ["rock"], "listenedOn": "2026-12-10"}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rating").value(4))
                .andExpect(jsonPath("$.body").value("다시 들으니 별로"))
                .andExpect(jsonPath("$.tags").value(contains("rock")))
                .andExpect(jsonPath("$.listenedOn").value("2026-12-10"))
                .andExpect(jsonPath("$.target.title").value("OK Computer"));

        asAdmin(delete("/api/admin/music/reviews/{id}", id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/music/reviews/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void 없는_평론을_수정하거나_삭제하면_404다() throws Exception {
        asAdmin(put("/api/admin/music/reviews/{id}", 999), """
                {"rating": 4, "body": "", "tags": [], "listenedOn": "2026-12-10"}
                """)
                .andExpect(status().isNotFound());
        asAdmin(delete("/api/admin/music/reviews/{id}", 999)).andExpect(status().isNotFound());
    }

    @Test
    void 플레이리스트를_만들고_slug가_겹치면_409다() throws Exception {
        String body = """
                {"slug": "christmas-carols", "title": "캐럴", "description": "겨울", "spotifyUrl": null, "sortOrder": 1}
                """;
        asAdmin(post("/api/admin/music/playlists"), body)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").value("christmas-carols"))
                .andExpect(jsonPath("$.trackCount").value(0));

        asAdmin(post("/api/admin/music/playlists"), body).andExpect(status().isConflict());
        asAdmin(post("/api/admin/music/playlists"), body.replace("christmas-carols", "Bad Slug"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void 플레이리스트_정보를_수정하고_삭제한다() throws Exception {
        asAdmin(post("/api/admin/music/playlists"), """
                {"slug": "carols", "title": "캐럴", "description": "", "sortOrder": 1}
                """).andExpect(status().isCreated());

        asAdmin(put("/api/admin/music/playlists/{slug}", "carols"), """
                {"title": "크리스마스 캐럴", "description": "겨울 노래", "spotifyUrl": "https://open.spotify.com/playlist/x", "sortOrder": 3}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("크리스마스 캐럴"))
                .andExpect(jsonPath("$.spotifyUrl").value("https://open.spotify.com/playlist/x"));

        asAdmin(delete("/api/admin/music/playlists/{slug}", "carols")).andExpect(status().isNoContent());
        mvc.perform(get("/api/music/playlists/{slug}", "carols")).andExpect(status().isNotFound());
        asAdmin(delete("/api/admin/music/playlists/{slug}", "carols")).andExpect(status().isNotFound());
    }

    @Test
    void 플레이리스트_항목을_통째로_교체한다() throws Exception {
        asAdmin(post("/api/admin/music/playlists"), """
                {"slug": "carols", "title": "캐럴", "description": "", "sortOrder": 1}
                """).andExpect(status().isCreated());
        String first = """
                [{"artist": {"name": "Mariah Carey", "itunesId": "101"}, "track": {"title": "All I Want", "itunesId": "301"}, "comment": "시즌 시작"},
                 {"artist": {"name": "Wham!", "itunesId": "102"}, "track": {"title": "Last Christmas", "itunesId": "302"}}]
                """;
        asAdmin(put("/api/admin/music/playlists/{slug}/items", "carols"), first)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].title").value(contains("All I Want", "Last Christmas")))
                .andExpect(jsonPath("$.items[*].position").value(contains(1, 2)))
                .andExpect(jsonPath("$.items[0].comment").value("시즌 시작"));

        String reordered = """
                [{"artist": {"name": "Wham!", "itunesId": "102"}, "track": {"title": "Last Christmas", "itunesId": "302"}, "comment": "먼저"},
                 {"artist": {"name": "Mariah Carey", "itunesId": "101"}, "track": {"title": "All I Want", "itunesId": "301"}}]
                """;
        asAdmin(put("/api/admin/music/playlists/{slug}/items", "carols"), reordered)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].title").value(contains("Last Christmas", "All I Want")))
                .andExpect(jsonPath("$.trackCount").value(2));

        assertThat(count("track")).isEqualTo(2);
        assertThat(count("playlist_item")).isEqualTo(2);

        asAdmin(put("/api/admin/music/playlists/{slug}/items", "missing"), first).andExpect(status().isNotFound());
        asAdmin(put("/api/admin/music/playlists/{slug}/items", "carols"), """
                [{"artist": {"name": "Wham!"}}]
                """).andExpect(status().isBadRequest());
    }

    @Test
    void 플레이리스트_응답은_sortOrder와_trackId를_담는다() throws Exception {
        createCarols();

        replaceItems(MANUAL_ITEM)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sortOrder").value(1))
                .andExpect(jsonPath("$.items[0].trackId").isNumber());
    }

    @Test
    void trackId로_보낸_항목은_기존_곡을_재사용한다() throws Exception {
        createCarols();
        int trackId = firstTrackId(replaceItems(MANUAL_ITEM));

        replaceItems("[{\"trackId\": %d, \"comment\": \"다시\"}]".formatted(trackId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].trackId").value(trackId))
                .andExpect(jsonPath("$.items[0].title").value("Demo Song"))
                .andExpect(jsonPath("$.items[0].comment").value("다시"));

        assertThat(count("track")).isEqualTo(1);
        assertThat(count("artist")).isEqualTo(1);
    }

    @Test
    void 잘못된_곡_참조는_400이고_기존_항목을_유지한다() throws Exception {
        createCarols();
        int trackId = firstTrackId(replaceItems(MANUAL_ITEM));

        replaceItems("[{\"trackId\": 999999}]").andExpect(status().isBadRequest());
        replaceItems("""
                [{"trackId": %d, "artist": {"name": "Indie"}, "track": {"title": "Demo Song"}}]
                """.formatted(trackId))
                .andExpect(status().isBadRequest());
        replaceItems("[{\"comment\": \"곡 없음\"}]").andExpect(status().isBadRequest());

        assertThat(count("playlist_item")).isEqualTo(1);
        assertThat(count("track")).isEqualTo(1);
    }

    @Test
    void 같은_itunesId를_고쳐서_저장하면_값을_갱신한다() throws Exception {
        createReview(TRACK_REVIEW);

        asAdmin(post("/api/admin/music/reviews"), TRACK_REVIEW
                        .replace("Radiohead", "라디오헤드")
                        .replace("OK Computer", "오케이 컴퓨터")
                        .replace("Airbag", "에어백"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.target.title").value("에어백"))
                .andExpect(jsonPath("$.target.artistName").value("라디오헤드"))
                .andExpect(jsonPath("$.target.albumTitle").value("오케이 컴퓨터"));

        assertThat(count("artist")).isEqualTo(1);
        assertThat(count("album")).isEqualTo(1);
        assertThat(count("track")).isEqualTo(1);
    }

    @Test
    void 곡을_저장해도_앨범_아티스트_이름은_덮어쓰지_않는다() throws Exception {
        createReview(ALBUM_REVIEW);

        createReview("""
                {"artist": {"name": "Radiohead & Guest"}, "album": {"title": "OK Computer", "itunesId": "200"},
                 "track": {"title": "Duet", "itunesId": "999"},
                 "rating": 7, "body": "", "tags": [], "listenedOn": "2026-12-02"}
                """);

        assertThat(jdbc.queryForObject(
                "SELECT ar.name FROM album al JOIN artist ar ON ar.id = al.artist_id", String.class))
                .isEqualTo("Radiohead");
    }

    @Test
    void 숫자가_아닌_itunesId는_400이다() throws Exception {
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW.replace("\"200\"", "\"abc\""))
                .andExpect(status().isBadRequest());
    }

    void createCarols() throws Exception {
        asAdmin(post("/api/admin/music/playlists"), """
                {"slug": "carols", "title": "캐럴", "description": "", "sortOrder": 1}
                """).andExpect(status().isCreated());
    }

    ResultActions replaceItems(String body) throws Exception {
        return asAdmin(put("/api/admin/music/playlists/{slug}/items", "carols"), body);
    }

    int firstTrackId(ResultActions playlist) throws Exception {
        return JsonPath.read(playlist.andReturn().getResponse().getContentAsString(), "$.items[0].trackId");
    }
}
