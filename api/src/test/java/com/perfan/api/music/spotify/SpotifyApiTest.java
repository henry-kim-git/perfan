package com.perfan.api.music.spotify;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.perfan.api.PostgresIntegrationTest;
import com.perfan.api.auth.AuthCookies;
import com.perfan.api.auth.JwtTokenProvider;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@TestPropertySource(properties = {
        "app.auth.admin-email=admin@example.com",
        "app.spotify.client-id=",
        "app.spotify.client-secret="
})
class SpotifyApiTest extends PostgresIntegrationTest {

    @Autowired WebApplicationContext context;
    @Autowired JwtTokenProvider tokenProvider;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    ResultActions searchAsAdmin(String type, String query) throws Exception {
        return mvc.perform(get("/api/admin/spotify/search")
                .param("type", type)
                .param("q", query)
                .cookie(new Cookie(AuthCookies.NAME, tokenProvider.issue("admin@example.com"))));
    }

    @Test
    void 관리자가_아니면_검색을_막는다() throws Exception {
        mvc.perform(get("/api/admin/spotify/search").param("type", "album").param("q", "a"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void 검색어가_비었거나_타입이_잘못되면_400() throws Exception {
        searchAsAdmin("album", " ").andExpect(status().isBadRequest());
        searchAsAdmin("artist", "a").andExpect(status().isBadRequest());
    }

    @Test
    void 시크릿이_설정되지_않으면_503과_안내_메시지() throws Exception {
        searchAsAdmin("track", "a")
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message").value("Spotify 연동이 설정되지 않았습니다"));
    }
}
