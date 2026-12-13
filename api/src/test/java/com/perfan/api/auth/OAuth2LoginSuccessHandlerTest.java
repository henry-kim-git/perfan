package com.perfan.api.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;

class OAuth2LoginSuccessHandlerTest {

    final AuthProperties properties = new AuthProperties(
            "admin@example.com", "test-jwt-secret-that-is-at-least-32-bytes-long", Duration.ofDays(1), false);
    final JwtTokenProvider tokenProvider = new JwtTokenProvider(properties, Clock.systemUTC());
    final OAuth2LoginSuccessHandler handler =
            new OAuth2LoginSuccessHandler(properties, tokenProvider, new AuthCookies(properties));

    MockHttpServletResponse loginAs(String email, boolean emailVerified) throws Exception {
        var authorities = List.of(new SimpleGrantedAuthority("OAUTH2_USER"));
        var user = new DefaultOAuth2User(authorities, Map.of("email", email, "email_verified", emailVerified), "email");
        var authentication = new OAuth2AuthenticationToken(user, authorities, "google");
        var response = new MockHttpServletResponse();
        handler.onAuthenticationSuccess(new MockHttpServletRequest(), response, authentication);
        return response;
    }

    @Test
    void 관리자_이메일이면_토큰_쿠키를_심고_관리자_페이지로_보낸다() throws Exception {
        MockHttpServletResponse response = loginAs("Admin@Example.com", true);

        assertThat(response.getRedirectedUrl()).isEqualTo("/admin");
        String cookie = response.getHeader(HttpHeaders.SET_COOKIE);
        assertThat(cookie).startsWith(AuthCookies.NAME + "=").contains("HttpOnly", "SameSite=Lax", "Max-Age=86400");
        String token = cookie.substring((AuthCookies.NAME + "=").length(), cookie.indexOf(';'));
        assertThat(tokenProvider.parseEmail(token)).contains("Admin@Example.com");
    }

    @Test
    void 다른_이메일이면_쿠키_없이_로그인_페이지로_돌려보낸다() throws Exception {
        MockHttpServletResponse response = loginAs("visitor@example.com", true);

        assertThat(response.getRedirectedUrl()).isEqualTo("/admin/login?error=forbidden");
        assertThat(response.getHeader(HttpHeaders.SET_COOKIE)).isNull();
    }

    @Test
    void 이메일_인증이_안_된_계정이면_관리자_이메일이어도_거부한다() throws Exception {
        MockHttpServletResponse response = loginAs("admin@example.com", false);

        assertThat(response.getRedirectedUrl()).isEqualTo("/admin/login?error=forbidden");
        assertThat(response.getHeader(HttpHeaders.SET_COOKIE)).isNull();
    }
}
