package com.perfan.api.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.perfan.api.PostgresIntegrationTest;
import jakarta.servlet.http.Cookie;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@TestPropertySource(properties = "app.auth.admin-email=admin@example.com")
class AuthApiTest extends PostgresIntegrationTest {

    @Autowired
    WebApplicationContext context;

    @Autowired
    AuthProperties properties;

    @Autowired
    JwtTokenProvider tokenProvider;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    Cookie tokenCookie(String token) {
        return new Cookie(AuthCookies.NAME, token);
    }

    Cookie adminCookie() {
        return tokenCookie(tokenProvider.issue("admin@example.com"));
    }

    @Test
    void 비로그인으로_내_정보를_조회하면_401_공통_에러를_준다() throws Exception {
        mvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void 관리자_토큰이면_내_정보를_준다() throws Exception {
        mvc.perform(get("/api/auth/me").cookie(adminCookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("admin@example.com"))
                .andExpect(jsonPath("$.role").value("ADMIN"));
    }

    @Test
    void 위조_만료_관리자가_아닌_토큰은_401이다() throws Exception {
        var forged = new JwtTokenProvider(
                new AuthProperties("admin@example.com", "another-secret-that-is-also-at-least-32-bytes",
                        Duration.ofDays(1), false),
                Clock.systemUTC()).issue("admin@example.com");
        var expired = new JwtTokenProvider(properties,
                Clock.fixed(Instant.now().minus(Duration.ofDays(2)), ZoneOffset.UTC)).issue("admin@example.com");
        var visitor = tokenProvider.issue("visitor@example.com");

        for (String token : new String[] {forged, expired, visitor}) {
            mvc.perform(get("/api/auth/me").cookie(tokenCookie(token)))
                    .andExpect(status().isUnauthorized());
        }
    }

    @Test
    void 관리자_API는_비로그인이면_401이고_관리자면_보안을_통과한다() throws Exception {
        mvc.perform(get("/api/admin/anything"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        mvc.perform(get("/api/admin/anything").cookie(adminCookie()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void 비로그인_쓰기_요청은_401이다() throws Exception {
        var writeMethods = new HttpMethod[] {HttpMethod.POST, HttpMethod.PUT, HttpMethod.PATCH, HttpMethod.DELETE};

        for (HttpMethod method : writeMethods) {
            for (String path : new String[] {"/api/anything", "/api/admin/anything"}) {
                mvc.perform(request(method, path))
                        .andExpect(status().isUnauthorized())
                        .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
            }
        }
    }

    @Test
    void 공개_GET_API는_비로그인으로도_보안을_통과한다() throws Exception {
        mvc.perform(get("/api/anything"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void 로그아웃하면_토큰_쿠키를_만료시킨다() throws Exception {
        mvc.perform(post("/api/auth/logout").cookie(adminCookie()))
                .andExpect(status().isNoContent())
                .andExpect(header().string(HttpHeaders.SET_COOKIE,
                        allOf(startsWith(AuthCookies.NAME + "="), containsString("Max-Age=0"))));
    }

    @Test
    void 구글_로그인_시작_경로는_api_콜백으로_구글_인가_페이지에_보낸다() throws Exception {
        var result = mvc.perform(get("/api/auth/oauth2/authorization/google"))
                .andExpect(status().is3xxRedirection())
                .andReturn();

        String location = URLDecoder.decode(result.getResponse().getHeader(HttpHeaders.LOCATION), StandardCharsets.UTF_8);
        assertThat(location)
                .startsWith("https://accounts.google.com/")
                .contains("redirect_uri=http://localhost/api/auth/login/oauth2/code/google");
    }
}
