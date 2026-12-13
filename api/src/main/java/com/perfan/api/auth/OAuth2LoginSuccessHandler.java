package com.perfan.api.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

@Component
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    public static final String ADMIN_HOME = "/admin";
    public static final String LOGIN_PAGE = "/admin/login";
    public static final String FORBIDDEN_REDIRECT = LOGIN_PAGE + "?error=forbidden";

    private final AuthProperties properties;
    private final JwtTokenProvider tokenProvider;
    private final AuthCookies cookies;

    public OAuth2LoginSuccessHandler(AuthProperties properties, JwtTokenProvider tokenProvider, AuthCookies cookies) {
        this.properties = properties;
        this.tokenProvider = tokenProvider;
        this.cookies = cookies;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException {
        discardLoginSession(request);
        OAuth2User user = (OAuth2User) authentication.getPrincipal();
        String email = user.getAttribute("email");
        boolean emailVerified = Boolean.TRUE.equals(user.getAttribute("email_verified"));

        if (!emailVerified || !properties.isAdminEmail(email)) {
            response.sendRedirect(FORBIDDEN_REDIRECT);
            return;
        }
        response.addHeader(HttpHeaders.SET_COOKIE, cookies.withToken(tokenProvider.issue(email)).toString());
        response.sendRedirect(ADMIN_HOME);
    }

    private void discardLoginSession(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }
}
