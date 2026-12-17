package com.perfan.api.music.musicbrainz;

import com.perfan.api.music.ReviewType;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.http.HttpHeaders;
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
@EnableConfigurationProperties(MusicBrainzProperties.class)
public class MusicBrainzClient {

    private static final String BASE_URL = "https://musicbrainz.org/ws/2/";
    private static final String SEARCH_URL = BASE_URL + "{entity}?query={query}&limit={limit}&fmt=json";
    private static final String RELEASE_URL = BASE_URL
            + "release/{mbid}?inc=artist-rels+recordings+recording-level-rels+work-rels+work-level-rels"
            + "+release-groups+genres&fmt=json";
    private static final String RECORDING_URL =
            BASE_URL + "recording/{mbid}?inc=artist-rels+work-rels+work-level-rels+genres&fmt=json";
    private static final int RESULT_LIMIT = 10;
    private static final List<Integer> THROTTLED_STATUSES =
            List.of(HttpStatus.TOO_MANY_REQUESTS.value(), HttpStatus.SERVICE_UNAVAILABLE.value());
    private static final JsonMapper JSON = JsonMapper.builder().build();

    private final RestClient client;
    private final RequestThrottle throttle;

    @Autowired
    public MusicBrainzClient(MusicBrainzProperties properties) {
        this(createClient(properties), new RequestThrottle(properties.interval(), System::nanoTime, Thread::sleep));
    }

    MusicBrainzClient(RestClient client, RequestThrottle throttle) {
        this.client = client;
        this.throttle = throttle;
    }

    public List<MusicBrainzCandidate> search(ReviewType type, String artist, String title) {
        if (type == ReviewType.ALBUM) {
            String query = "release:%s AND artist:%s".formatted(phrase(title), phrase(artist));
            return fetch(MusicBrainzResponses.ReleaseSearch.class,
                    response -> Objects.requireNonNull(response.releases()).stream().map(release -> release.toCandidate()).toList(),
                    SEARCH_URL, "release", query, RESULT_LIMIT);
        }
        String query = "recording:%s AND artist:%s".formatted(phrase(title), phrase(artist));
        return fetch(MusicBrainzResponses.RecordingSearch.class,
                response -> Objects.requireNonNull(response.recordings()).stream().map(recording -> recording.toCandidate()).toList(),
                SEARCH_URL, "recording", query, RESULT_LIMIT);
    }

    public MusicBrainzDetails details(ReviewType type, UUID mbid) {
        if (type == ReviewType.ALBUM) {
            return fetch(MusicBrainzResponses.ReleaseDetail.class,
                    response -> response.toDetails(), RELEASE_URL, mbid);
        }
        return fetch(MusicBrainzResponses.RecordingDetail.class,
                response -> response.toDetails(), RECORDING_URL, mbid);
    }

    private <T, R> R fetch(Class<T> responseType, Function<T, R> mapper, String url, Object... variables) {
        try {
            throttle.acquire();
            String body = client.get().uri(url, variables).retrieve().body(String.class);
            if (body == null) {
                throw new RestClientException("빈 응답");
            }
            return mapper.apply(JSON.readValue(body, responseType));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw failure(HttpStatus.SERVICE_UNAVAILABLE, "MusicBrainz 호출이 중단되었습니다", e);
        } catch (RestClientResponseException e) {
            if (THROTTLED_STATUSES.contains(e.getStatusCode().value())) {
                throw failure(HttpStatus.SERVICE_UNAVAILABLE,
                        "MusicBrainz 호출 한도를 넘었습니다. 잠시 후 다시 시도하세요", e);
            }
            throw failure(HttpStatus.BAD_GATEWAY, "MusicBrainz 호출에 실패했습니다", e);
        } catch (RestClientException | JacksonException | NullPointerException e) {
            throw failure(HttpStatus.BAD_GATEWAY, "MusicBrainz 호출에 실패했습니다", e);
        }
    }

    private static String phrase(String value) {
        return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }

    private static ResponseStatusException failure(HttpStatus status, String message, Exception cause) {
        log.warn("MusicBrainz 호출 실패: {}", cause.getMessage());
        return new ResponseStatusException(status, message, cause);
    }

    private static RestClient createClient(MusicBrainzProperties properties) {
        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(properties.timeout());
        requestFactory.setReadTimeout(properties.timeout());
        return RestClient.builder()
                .requestFactory(requestFactory)
                .defaultHeader(HttpHeaders.USER_AGENT, properties.userAgent())
                .build();
    }
}
