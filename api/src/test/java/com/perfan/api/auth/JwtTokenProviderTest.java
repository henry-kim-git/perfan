package com.perfan.api.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class JwtTokenProviderTest {

    static final String SECRET = "test-jwt-secret-that-is-at-least-32-bytes-long";
    static final Instant ISSUED_AT = Instant.parse("2026-12-13T00:00:00Z");

    static AuthProperties properties(String secret) {
        return new AuthProperties("admin@example.com", secret, Duration.ofDays(1), false);
    }

    static JwtTokenProvider providerAt(Instant now, String secret) {
        return new JwtTokenProvider(properties(secret), Clock.fixed(now, ZoneOffset.UTC));
    }

    @Test
    void 발급한_토큰에서_이메일을_꺼낸다() {
        JwtTokenProvider provider = providerAt(ISSUED_AT, SECRET);

        String token = provider.issue("admin@example.com");

        assertThat(provider.parseEmail(token)).contains("admin@example.com");
    }

    @Test
    void 유효기간이_지난_토큰은_거부한다() {
        String token = providerAt(ISSUED_AT, SECRET).issue("admin@example.com");

        JwtTokenProvider later = providerAt(ISSUED_AT.plus(Duration.ofDays(1)).plusSeconds(1), SECRET);

        assertThat(later.parseEmail(token)).isEmpty();
    }

    @Test
    void 다른_키로_서명한_토큰과_형식이_깨진_토큰은_거부한다() {
        String forged = providerAt(ISSUED_AT, "another-secret-that-is-also-at-least-32-bytes").issue("admin@example.com");
        JwtTokenProvider provider = providerAt(ISSUED_AT, SECRET);

        assertThat(provider.parseEmail(forged)).isEmpty();
        assertThat(provider.parseEmail("not-a-jwt")).isEmpty();
    }
}
