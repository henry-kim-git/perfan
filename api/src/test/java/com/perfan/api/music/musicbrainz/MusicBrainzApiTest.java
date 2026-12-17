package com.perfan.api.music.musicbrainz;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.perfan.api.PostgresIntegrationTest;
import com.perfan.api.auth.AuthCookies;
import com.perfan.api.auth.JwtTokenProvider;
import com.perfan.api.music.MusicWriteRequests.CreditRequest;
import com.perfan.api.music.ReviewType;
import jakarta.servlet.http.Cookie;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@TestPropertySource(properties = "app.auth.admin-email=admin@example.com")
class MusicBrainzApiTest extends PostgresIntegrationTest {

    static final UUID MBID = UUID.fromString("0b6b4ba0-d36f-47bd-b4ea-6a5b91842d29");

    @Autowired WebApplicationContext context;
    @Autowired JwtTokenProvider tokenProvider;
    @MockitoBean MusicBrainzClient musicBrainz;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    ResultActions asAdmin(MockHttpServletRequestBuilder request) throws Exception {
        return mvc.perform(request.cookie(new Cookie(AuthCookies.NAME, tokenProvider.issue("admin@example.com"))));
    }

    static MockHttpServletRequestBuilder search(String type, String artist, String title) {
        return get("/api/admin/musicbrainz/search")
                .param("type", type)
                .param("artist", artist)
                .param("title", title);
    }

    @Test
    void 관리자가_아니면_막는다() throws Exception {
        mvc.perform(search("album", "a", "b")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/musicbrainz/album/" + MBID)).andExpect(status().isUnauthorized());
    }

    @Test
    void 잘못된_파라미터는_400() throws Exception {
        asAdmin(search("artist", "a", "b")).andExpect(status().isBadRequest());
        asAdmin(search("album", " ", "b")).andExpect(status().isBadRequest());
        asAdmin(search("album", "a", " ")).andExpect(status().isBadRequest());
        asAdmin(get("/api/admin/musicbrainz/artist/" + MBID)).andExpect(status().isBadRequest());
        asAdmin(get("/api/admin/musicbrainz/album/not-a-uuid")).andExpect(status().isBadRequest());
    }

    @Test
    void 검색_후보를_돌려준다() throws Exception {
        when(musicBrainz.search(ReviewType.ALBUM, "Radiohead", "OK Computer")).thenReturn(List.of(
                new MusicBrainzCandidate("a", "OK Computer", "Radiohead", "1997", "GB", "12곡")));

        asAdmin(search("album", "Radiohead", "OK Computer"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].mbid").value("a"))
                .andExpect(jsonPath("$[0].detail").value("12곡"));
    }

    @Test
    void 장르와_참여자를_돌려준다() throws Exception {
        when(musicBrainz.details(ReviewType.TRACK, MBID)).thenReturn(new MusicBrainzDetails(
                List.of("k-pop"), List.of(new CreditRequest("composer", "IU"))));

        asAdmin(get("/api/admin/musicbrainz/track/" + MBID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.genres[0]").value("k-pop"))
                .andExpect(jsonPath("$.credits[0].role").value("composer"))
                .andExpect(jsonPath("$.credits[0].name").value("IU"));
    }
}
