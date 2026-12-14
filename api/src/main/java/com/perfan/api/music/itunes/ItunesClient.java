package com.perfan.api.music.itunes;

import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Component
@EnableConfigurationProperties(ItunesProperties.class)
public class ItunesClient {

    private static final String SEARCH_URL =
            "https://itunes.apple.com/search?term={term}&country=us&media=music&entity={entity}&limit={limit}";
    private static final int RESULT_LIMIT = 10;
    private static final List<Integer> THROTTLED_STATUSES =
            List.of(HttpStatus.FORBIDDEN.value(), HttpStatus.TOO_MANY_REQUESTS.value());
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final RestClient client;

    @Autowired
    public ItunesClient(ItunesProperties properties) {
        this(createClient(properties));
    }

    ItunesClient(RestClient client) {
        this.client = client;
    }

    public List<ItunesSearchResult> search(ItunesSearchType type, String query) {
        try {
            String body = client.get()
                    .uri(SEARCH_URL, query, type.entity(), RESULT_LIMIT)
                    .retrieve()
                    .body(String.class);
            if (body == null) {
                throw new RestClientException("빈 검색 응답");
            }
            var results = JSON.readValue(body, ItunesResponses.Search.class).results();
            if (results == null) {
                throw new RestClientException("결과 없는 검색 응답");
            }
            return results.stream()
                    .filter(item -> item.isUsable(type))
                    .map(item -> item.toResult(type))
                    .toList();
        } catch (RestClientResponseException e) {
            if (THROTTLED_STATUSES.contains(e.getStatusCode().value())) {
                throw failure(HttpStatus.SERVICE_UNAVAILABLE, "iTunes 검색 한도를 넘었습니다. 잠시 후 다시 시도하세요", e);
            }
            throw failure(HttpStatus.BAD_GATEWAY, "iTunes 검색에 실패했습니다", e);
        } catch (RestClientException | JacksonException e) {
            throw failure(HttpStatus.BAD_GATEWAY, "iTunes 검색에 실패했습니다", e);
        }
    }

    private static ResponseStatusException failure(HttpStatus status, String message, Exception cause) {
        log.warn("iTunes 호출 실패: {}", cause.getMessage());
        return new ResponseStatusException(status, message, cause);
    }

    private static RestClient createClient(ItunesProperties properties) {
        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(properties.timeout());
        requestFactory.setReadTimeout(properties.timeout());
        return RestClient.builder().requestFactory(requestFactory).build();
    }
}
