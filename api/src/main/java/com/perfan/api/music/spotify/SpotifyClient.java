package com.perfan.api.music.spotify;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Slf4j
@Component
@EnableConfigurationProperties(SpotifyProperties.class)
public class SpotifyClient {

    private static final String TOKEN_URL = "https://accounts.spotify.com/api/token";
    private static final String SEARCH_URL = "https://api.spotify.com/v1/search?type={type}&limit={limit}&q={query}";
    private static final int RESULT_LIMIT = 10;
    private static final Duration EXPIRY_MARGIN = Duration.ofSeconds(60);

    private final RestClient client;
    private final SpotifyProperties properties;
    private final Clock clock;
    private String accessToken;
    private Instant accessTokenExpiresAt = Instant.MIN;

    @Autowired
    public SpotifyClient(SpotifyProperties properties, Clock clock) {
        this(createClient(properties), properties, clock);
    }

    SpotifyClient(RestClient client, SpotifyProperties properties, Clock clock) {
        this.client = client;
        this.properties = properties;
        this.clock = clock;
    }

    public List<SpotifySearchResult> search(SpotifySearchType type, String query) {
        if (!properties.isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Spotify 연동이 설정되지 않았습니다");
        }
        try {
            SpotifyResponses.Search response = client.get()
                    .uri(SEARCH_URL, type.apiValue(), RESULT_LIMIT, query)
                    .headers(headers -> headers.setBearerAuth(validAccessToken()))
                    .retrieve()
                    .body(SpotifyResponses.Search.class);
            if (response == null) {
                throw new RestClientException("빈 검색 응답");
            }
            return response.results(type);
        } catch (RestClientException e) {
            log.warn("Spotify 호출 실패: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Spotify 검색에 실패했습니다", e);
        }
    }

    private synchronized String validAccessToken() {
        if (clock.instant().isBefore(accessTokenExpiresAt)) {
            return accessToken;
        }
        var form = new LinkedMultiValueMap<String, String>();
        form.add("grant_type", "client_credentials");
        SpotifyResponses.Token token = client.post()
                .uri(TOKEN_URL)
                .headers(headers -> headers.setBasicAuth(properties.clientId(), properties.clientSecret()))
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(form)
                .retrieve()
                .body(SpotifyResponses.Token.class);
        if (token == null) {
            throw new RestClientException("빈 토큰 응답");
        }
        accessToken = token.accessToken();
        accessTokenExpiresAt = clock.instant().plusSeconds(token.expiresInSeconds()).minus(EXPIRY_MARGIN);
        return accessToken;
    }

    private static RestClient createClient(SpotifyProperties properties) {
        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(properties.timeout());
        requestFactory.setReadTimeout(properties.timeout());
        return RestClient.builder().requestFactory(requestFactory).build();
    }
}
