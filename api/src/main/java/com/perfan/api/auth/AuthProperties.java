package com.perfan.api.auth;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@ConfigurationProperties("app.auth")
@Validated
public record AuthProperties(String adminEmail, @NotNull @NotEmpty @NotBlank @Size(min = 32) String jwtSecret,
        Duration tokenTtl,
        boolean cookieSecure) {

    public boolean isAdminEmail(String email) {
        return adminEmail != null && !adminEmail.isBlank() && adminEmail.equalsIgnoreCase(email);
    }
}
