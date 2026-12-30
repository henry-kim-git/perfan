package com.perfan.api.music;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.verifyNoMoreInteractions;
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
import com.perfan.api.web.WebCacheRevalidator;
import jakarta.servlet.http.Cookie;
import java.util.Collections;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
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
             "rating": 9, "body": "명반", "genres": [], "credits": [], "tags": ["grammy-2027"]}
            """;

    static final String TRACK_REVIEW = """
            {"artist": {"name": "Radiohead", "itunesId": "100"},
             "album": {"title": "OK Computer", "itunesId": "200"},
             "track": {"title": "Airbag", "trackNo": 1, "itunesId": "300"},
             "rating": 8, "body": "", "genres": [], "credits": [], "tags": []}
            """;

    @Autowired
    WebApplicationContext context;
    @Autowired
    JwtTokenProvider tokenProvider;
    @Autowired
    JdbcTemplate jdbc;
    @MockitoBean
    WebCacheRevalidator revalidator;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        jdbc.execute("TRUNCATE review, track, album, artist CASCADE");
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

    void deleteReview(long reviewId) throws Exception {
        asAdmin(delete("/api/admin/music/reviews/{id}", reviewId))
                .andExpect(status().isNoContent());
    }

    void expectDuplicate(String body) throws Exception {
        asAdmin(post("/api/admin/music/reviews"), body)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CONFLICT"))
                .andExpect(jsonPath("$.message").value("이미 평론이 있습니다"));
    }

    static final String MANUAL_ALBUM = """
            {"artist": {"name": "Indie"}, "album": {"title": "Demo"},
             "rating": 6, "body": "", "genres": [], "credits": [], "tags": []}
            """;

    static final String MANUAL_TRACK = """
            {"artist": {"name": "Indie"}, "track": {"title": "Single"},
             "rating": 6, "body": "", "genres": [], "credits": [], "tags": []}
            """;

    @Test
    void 같은_앨범이나_곡에_평론을_또_쓰면_409다() throws Exception {
        createReview(ALBUM_REVIEW);
        createReview(TRACK_REVIEW);

        expectDuplicate(ALBUM_REVIEW);
        expectDuplicate(TRACK_REVIEW);
        assertThat(count("review")).isEqualTo(2);
    }

    @Test
    void 직접_입력한_작품은_대소문자가_달라도_같은_작품이다() throws Exception {
        createReview(MANUAL_ALBUM);
        createReview(MANUAL_TRACK);

        expectDuplicate(MANUAL_ALBUM.replace("Indie", "INDIE").replace("Demo", "demo"));
        expectDuplicate(MANUAL_TRACK.replace("Single", "single"));
        assertThat(count("artist")).isEqualTo(1);
        assertThat(count("album")).isEqualTo(1);
        assertThat(count("track")).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT name FROM artist", String.class)).isEqualTo("Indie");
        assertThat(jdbc.queryForObject("SELECT title FROM album", String.class)).isEqualTo("Demo");
    }

    @Test
    void iTunes_앨범을_직접_다시_입력해도_409다() throws Exception {
        createReview(ALBUM_REVIEW);

        expectDuplicate(MANUAL_ALBUM.replace("Indie", "radiohead").replace("Demo", "ok computer"));
        assertThat(count("album")).isEqualTo(1);
    }

    @Test
    void 직접_입력한_작품을_iTunes로_다시_쓰면_연결하고_409다() throws Exception {
        createReview(MANUAL_ALBUM);
        String fromItunes = ALBUM_REVIEW.replace("Radiohead", "Indie").replace("OK Computer", "Demo");

        expectDuplicate(fromItunes);
        jdbc.update("DELETE FROM review");
        createReview(fromItunes);

        assertThat(count("album")).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT itunes_id FROM album", String.class)).isEqualTo("200");
    }

    @Test
    void itunesId가_다른_같은_제목_앨범은_다른_앨범이다() throws Exception {
        createReview(ALBUM_REVIEW);
        createReview(ALBUM_REVIEW.replace("\"200\"", "\"201\""));

        assertThat(count("album")).isEqualTo(2);
    }

    int count(String table) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM " + table, Integer.class);
    }

    @Test
    void 관리자가_아니면_쓰기를_막는다() throws Exception {
        mvc.perform(post("/api/admin/music/reviews").contentType(MediaType.APPLICATION_JSON)
                .content(ALBUM_REVIEW))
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
                .andExpect(jsonPath("$.rating").value(9))
                .andExpect(jsonPath("$.stars").doesNotExist())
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
    void itunesId가_없으면_이름이_같은_아티스트만_재사용한다() throws Exception {
        String withoutItunesId = """
                {"artist": {"name": "Indie"}, "album": {"title": "Demo"},
                 "rating": 6, "body": "", "genres": [], "credits": [], "tags": []}
                """;
        createReview(withoutItunesId);
        createReview(withoutItunesId.replace("Demo", "Demo 2"));

        assertThat(count("artist")).isEqualTo(1);
        assertThat(count("album")).isEqualTo(2);
    }

    @Test
    void 직접_입력과_iTunes의_같은_이름_아티스트는_하나로_합친다() throws Exception {
        String manual = """
                {"artist": {"name": "Radiohead"}, "album": {"title": "Demo"},
                 "rating": 6, "body": "", "genres": [], "credits": [], "tags": []}
                """;
        createReview(manual);
        createReview(ALBUM_REVIEW);
        createReview(manual.replace("Demo", "Demo 2"));

        assertThat(count("artist")).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT itunes_id FROM artist", String.class)).isEqualTo("100");
    }

    @Test
    void 곡의_앨범과_다른_앨범_값은_덮어쓰지_않는다() throws Exception {
        deleteReview(createReview(TRACK_REVIEW));

        createReview(TRACK_REVIEW
                .replace("\"200\"", "\"201\"")
                .replace("OK Computer", "Other Collection"));

        assertThat(jdbc.queryForObject("SELECT title FROM album", String.class)).isEqualTo("OK Computer");
    }

    @Test
    void ID_없는_앨범은_제목이_다르면_덮어쓰지_않는다() throws Exception {
        String review = TRACK_REVIEW.replace("\"200\"", "null");
        deleteReview(createReview(review));

        createReview(review.replace("OK Computer", "Other Collection"));

        assertThat(jdbc.queryForObject("SELECT title FROM album", String.class)).isEqualTo("OK Computer");
    }

    @Test
    void 점수는_0점과_100점도_저장한다() throws Exception {
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW.replace("\"rating\": 9", "\"rating\": 0"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rating").value(0));
        jdbc.update("DELETE FROM review");
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW.replace("\"rating\": 9", "\"rating\": 100"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rating").value(100));
    }

    @Test
    void 잘못된_평론_요청은_400이다() throws Exception {
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW.replace("\"rating\": 9", "\"rating\": 101"))
                .andExpect(status().isBadRequest());
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW.replace("\"rating\": 9", "\"rating\": -1"))
                .andExpect(status().isBadRequest());
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW.replace("grammy-2027", "Grammy 2027"))
                .andExpect(status().isBadRequest());
        asAdmin(post("/api/admin/music/reviews"),
                """
                        {"artist": {"name": "Radiohead"}, "rating": 9, "body": "", "genres": [], "credits": [], "tags": []}
                        """)
                .andExpect(status().isBadRequest());
        assertThat(count("review")).isZero();
    }

    @Test
    void 평론을_만들고_지우면_web_캐시를_갱신한다() throws Exception {
        long id = createReview(MANUAL_ALBUM);
        verify(revalidator).revalidateMusicReviews();

        deleteReview(id);
        verify(revalidator).revalidateDeletedMusicReview(id);
        verifyNoMoreInteractions(revalidator);
    }

    @Test
    void 평론을_수정하면_web_캐시를_갱신한다() throws Exception {
        long id = createReview(MANUAL_ALBUM);

        asAdmin(put("/api/admin/music/reviews/{id}", id), """
                {"rating": 7, "body": "", "genres": [], "credits": [], "tags": [], "version": 0}
                """).andExpect(status().isOk());

        verify(revalidator, times(2)).revalidateMusicReviews();
    }

    @Test
    void 저장에_실패하면_web_캐시를_갱신하지_않는다() throws Exception {
        asAdmin(delete("/api/admin/music/reviews/{id}", 999)).andExpect(status().isNotFound());

        verifyNoInteractions(revalidator);
    }

    @Test
    void 평론을_수정하고_삭제한다() throws Exception {
        long id = createReview(ALBUM_REVIEW);

        asAdmin(put("/api/admin/music/reviews/{id}", id), """
                {"rating": 4, "body": "다시 들으니 별로", "genres": [], "credits": [], "tags": ["rock"], "version": 0}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rating").value(4))
                .andExpect(jsonPath("$.body").value("다시 들으니 별로"))
                .andExpect(jsonPath("$.tags").value(contains("rock")))
                .andExpect(jsonPath("$.target.title").value("OK Computer"));

        asAdmin(delete("/api/admin/music/reviews/{id}", id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/music/reviews/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void 평론을_차례대로_수정하면_첫번째가_저장된다() throws Exception {
        long id = createReview(ALBUM_REVIEW);

        asAdmin(put("/api/admin/music/reviews/{id}", id), """
                {"rating": 9, "body": "A가 고친 본문", "genres": [], "credits": [], "tags": [], "version": 0}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.body").value("A가 고친 본문"));

        asAdmin(put("/api/admin/music/reviews/{id}", id), """
                {"rating": 1, "body": "명반", "genres": [], "credits": [], "tags": [], "version": 0}
                """)
                .andExpect(status().isConflict());

        mvc.perform(get("/api/music/reviews/{id}", id))
                .andExpect(jsonPath("$.body").value("A가 고친 본문"))
                .andExpect(jsonPath("$.rating").value(9));
    }

    @Test
    void 없는_평론을_수정하거나_삭제하면_404다() throws Exception {
        asAdmin(put("/api/admin/music/reviews/{id}", 999), """
                {"rating": 4, "body": "", "genres": [], "credits": [], "tags": [], "version": 0}
                """)
                .andExpect(status().isNotFound());
        asAdmin(delete("/api/admin/music/reviews/{id}", 999)).andExpect(status().isNotFound());
    }

    @Test
    void 같은_itunesId를_고쳐서_저장하면_값을_갱신한다() throws Exception {
        deleteReview(createReview(TRACK_REVIEW));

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
                 "rating": 7, "body": "", "genres": [], "credits": [], "tags": []}
                """);

        assertThat(jdbc.queryForObject(
                "SELECT ar.name FROM album al JOIN artist ar ON ar.id = al.artist_id", String.class))
                .isEqualTo("Radiohead");
    }

    @Test
    void 앨범_아티스트를_고쳐도_다른_아티스트_이름은_바뀌지_않는다() throws Exception {
        createReview(TRACK_REVIEW);

        createReview(ALBUM_REVIEW.replace("\"Radiohead\", \"itunesId\": \"100\"", "\"Various Artists\""));

        assertThat(jdbc.queryForObject(
                "SELECT ar.name FROM album al JOIN artist ar ON ar.id = al.artist_id", String.class))
                .isEqualTo("Various Artists");
        assertThat(jdbc.queryForObject(
                "SELECT ar.name FROM track t JOIN artist ar ON ar.id = t.artist_id", String.class))
                .isEqualTo("Radiohead");
    }

    static String withInfo(String genres, String credits) {
        return ALBUM_REVIEW
                .replace("\"genres\": []", "\"genres\": " + genres)
                .replace("\"credits\": []", "\"credits\": " + credits);
    }

    static String credit(String role, String name) {
        return "{\"role\": \"" + role + "\", \"name\": \"" + name + "\"}";
    }

    @Test
    void 장르와_참여자를_입력한_순서대로_저장하고_수정하면_전체를_바꾼다() throws Exception {
        long id = createReview(withInfo("[\"Alternative\", \"Art Rock\"]",
                "[" + credit("프로듀서", "Nigel Godrich") + "," + credit("작곡", "Radiohead") + "]"));

        mvc.perform(get("/api/music/reviews/{id}", id))
                .andExpect(jsonPath("$.genres").value(contains("Alternative", "Art Rock")))
                .andExpect(jsonPath("$.credits[*].role").value(contains("프로듀서", "작곡")))
                .andExpect(jsonPath("$.credits[*].name").value(contains("Nigel Godrich", "Radiohead")));

        asAdmin(put("/api/admin/music/reviews/{id}", id), """
                {"rating": 9, "body": "", "tags": [], "genres": ["Rock"], "version": 1,
                 "credits": [{"role": "믹싱", "name": "Sean Slade"}]}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.genres").value(contains("Rock")))
                .andExpect(jsonPath("$.credits[*].name").value(contains("Sean Slade")));

        asAdmin(put("/api/admin/music/reviews/{id}", id), """
                {"rating": 9, "body": "", "tags": [], "genres": [], "credits": [], "version": 2}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.genres").isEmpty())
                .andExpect(jsonPath("$.credits").isEmpty());
        assertThat(count("review_credit")).isZero();
    }

    @Test
    void 참여자가_있는_평론도_삭제한다() throws Exception {
        long id = createReview(withInfo("[]", "[" + credit("작곡", "Radiohead") + "]"));

        asAdmin(delete("/api/admin/music/reviews/{id}", id)).andExpect(status().isNoContent());

        assertThat(count("review_credit")).isZero();
    }

    @Test
    void 잘못된_장르와_참여자는_400이다() throws Exception {
        String tooMany = String.join(",", Collections.nCopies(31, credit("작곡", "A")));
        for (String body : List.of(
                withInfo("[\"" + "a".repeat(51) + "\"]", "[]"),
                withInfo("[\" \"]", "[]"),
                withInfo("null", "[]"),
                withInfo("[]", "null"),
                withInfo("[]", "[" + credit("", "A") + "]"),
                withInfo("[]", "[" + credit("작곡", "a".repeat(201)) + "]"),
                withInfo("[]", "[" + tooMany + "]"))) {
            asAdmin(post("/api/admin/music/reviews"), body).andExpect(status().isBadRequest());
        }
        assertThat(count("review")).isZero();
    }

    @Test
    void 숫자가_아닌_itunesId는_400이다() throws Exception {
        asAdmin(post("/api/admin/music/reviews"), ALBUM_REVIEW.replace("\"200\"", "\"abc\""))
                .andExpect(status().isBadRequest());
    }

    @Test
    void 바이브_목록은_많이_쓴_순_같으면_이름순이다() throws Exception {
        int albumId = 200;
        for (String tags : List.of("\"night\", \"rock\"", "\"rock\"", "\"calm\"")) {
            createReview(ALBUM_REVIEW
                    .replace("\"200\"", "\"" + ++albumId + "\"")
                    .replace("OK Computer", "Album " + albumId)
                    .replace("[\"grammy-2027\"]", "[" + tags + "]"));
        }

        asAdmin(get("/api/admin/music/vibes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name").value(contains("rock", "calm", "night")))
                .andExpect(jsonPath("$[*].count").value(contains(2, 1, 1)));
    }

    @Test
    void 평론이_없으면_바이브_목록이_비고_관리자가_아니면_막는다() throws Exception {
        asAdmin(get("/api/admin/music/vibes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/admin/music/vibes")).andExpect(status().isUnauthorized());
    }
}
