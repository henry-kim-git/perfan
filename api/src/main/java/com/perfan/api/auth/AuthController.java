package com.perfan.api.auth;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthCookies cookies;

    public AuthController(AuthCookies cookies) {
        this.cookies = cookies;
    }

    @GetMapping("/me")
    public MeResponse me(@AuthenticationPrincipal String email) {
        return new MeResponse(email, JwtCookieAuthenticationFilter.ADMIN_ROLE);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookies.expired().toString())
                .build();
    }

    public record MeResponse(String email, String role) {
    }
}
