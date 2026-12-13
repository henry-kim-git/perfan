package com.perfan.api.auth;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.auth")
public record AuthProperties(String adminEmail, String jwtSecret, Duration tokenTtl, boolean cookieSecure) {

    public boolean isAdminEmail(String email) {
        return adminEmail != null && !adminEmail.isBlank() && adminEmail.equalsIgnoreCase(email);
    }
}
