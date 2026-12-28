package com.perfan.api.auth;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.auth")
public record AuthProperties(String adminEmail, String jwtSecret,
        Duration tokenTtl,
        boolean cookieSecure) {

    private static final int MIN_SECRET_LENGTH = 32;

    public AuthProperties {
        if (jwtSecret == null || jwtSecret.isBlank() || jwtSecret.length() < MIN_SECRET_LENGTH) {
            throw new IllegalStateException(
                    "app.auth.jwtSecret(JWT_SECRET)은 " + MIN_SECRET_LENGTH + "자 이상이어야 합니다");
        }
    }

    public boolean isAdminEmail(String email) {
        return adminEmail != null && !adminEmail.isBlank() && adminEmail.equalsIgnoreCase(email);
    }
}
