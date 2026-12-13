package com.perfan.api.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.WebUtils;

public class JwtCookieAuthenticationFilter extends OncePerRequestFilter {

    public static final String ADMIN_ROLE = "ADMIN";

    private final AuthProperties properties;
    private final JwtTokenProvider tokenProvider;

    public JwtCookieAuthenticationFilter(AuthProperties properties, JwtTokenProvider tokenProvider) {
        this.properties = properties;
        this.tokenProvider = tokenProvider;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Cookie cookie = WebUtils.getCookie(request, AuthCookies.NAME);
        if (cookie != null) {
            tokenProvider.parseEmail(cookie.getValue())
                    .filter(properties::isAdminEmail)
                    .ifPresent(this::authenticateAsAdmin);
        }
        chain.doFilter(request, response);
    }

    private void authenticateAsAdmin(String email) {
        var authority = new SimpleGrantedAuthority("ROLE_" + ADMIN_ROLE);
        var authentication = UsernamePasswordAuthenticationToken.authenticated(email, null, List.of(authority));
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }
}
