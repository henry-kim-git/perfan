package com.perfan.api.config;

import com.perfan.api.auth.AuthProperties;
import com.perfan.api.auth.JwtCookieAuthenticationFilter;
import com.perfan.api.auth.JwtTokenProvider;
import com.perfan.api.auth.OAuth2LoginSuccessHandler;
import com.perfan.api.common.JsonSecurityErrorHandler;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationFailureHandler;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableConfigurationProperties(AuthProperties.class)
public class SecurityConfig {

    private static final String OAUTH2_AUTHORIZATION_BASE = "/api/auth/oauth2/authorization";
    private static final String OAUTH2_CALLBACK_BASE = "/api/auth/login/oauth2/code/*";
    private static final String LOGIN_FAILED_REDIRECT = OAuth2LoginSuccessHandler.LOGIN_PAGE + "?error=failed";

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, AuthProperties properties,
            JwtTokenProvider tokenProvider, OAuth2LoginSuccessHandler successHandler,
            JsonSecurityErrorHandler errorHandler) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .oauth2Login(o -> o
                        .loginPage(OAuth2LoginSuccessHandler.LOGIN_PAGE)
                        .authorizationEndpoint(a -> a.baseUri(OAUTH2_AUTHORIZATION_BASE))
                        .redirectionEndpoint(r -> r.baseUri(OAUTH2_CALLBACK_BASE))
                        .successHandler(successHandler)
                        .failureHandler(new SimpleUrlAuthenticationFailureHandler(LOGIN_FAILED_REDIRECT)))
                .exceptionHandling(e -> e
                        .authenticationEntryPoint(errorHandler)
                        .accessDeniedHandler(errorHandler))
                .addFilterBefore(new JwtCookieAuthenticationFilter(properties, tokenProvider),
                        UsernamePasswordAuthenticationFilter.class)
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/actuator/health", "/error").permitAll()
                        .requestMatchers("/api/admin/**").hasRole(JwtCookieAuthenticationFilter.ADMIN_ROLE)
                        .requestMatchers("/api/auth/me").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/auth/logout").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/**").permitAll()
                        .anyRequest().authenticated());
        return http.build();
    }
}
