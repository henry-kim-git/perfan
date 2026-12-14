package com.perfan.api.music.spotify;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.ExpectedCount.once;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.hamcrest.Matchers.startsWith;

import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

class SpotifyClientTest {

    static final String TOKEN_URL = "https://accounts.spotify.com/api/token";
    static final String SEARCH_URL = "https://api.spotify.com/v1/search";

    static final String ALBUMS = """
            {"albums": {"items": [
              {"id": "albumSp", "name": "OK Computer", "release_date": "1997-05-21", "release_date_precision": "day",
               "images": [{"url": "https://img/small", "width": 64}, {"url": "https://img/large", "width": 640}],
               "artists": [{"id": "artistSp", "name": "Radiohead"}, {"id": "otherSp", "name": "Other"}]},
              {"id": "oldSp", "name": "Old", "release_date": "1997", "release_date_precision": "year",
               "images": [], "artists": [{"id": "artistSp", "name": "Radiohead"}]}
            ]}}
            """;

    static final String TRACKS = """
            {"tracks": {"items": [
              {"id": "trackSp", "name": "Airbag", "track_number": 1, "duration_ms": 284000,
               "artists": [{"id": "artistSp", "name": "Radiohead"}],
               "album": {"id": "albumSp", "name": "OK Computer", "release_date": "1997-05-21",
                         "release_date_precision": "day", "images": [{"url": "https://img/large", "width": 640}],
                         "artists": [{"id": "artistSp", "name": "Radiohead"}]}}
            ]}}
            """;

    final MutableClock clock = new MutableClock(Instant.parse("2026-12-14T00:00:00Z"));
    MockRestServiceServer server;
    SpotifyClient client;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        client = new SpotifyClient(builder.build(), properties("id", "secret"), clock);
    }

    static SpotifyProperties properties(String clientId, String clientSecret) {
        return new SpotifyProperties(clientId, clientSecret, Duration.ofSeconds(1));
    }

    void expectToken(String token) {
        server.expect(once(), requestTo(TOKEN_URL))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Basic aWQ6c2VjcmV0"))
                .andExpect(content().string("grant_type=client_credentials"))
                .andRespond(withSuccess(
                        "{\"access_token\": \"" + token + "\", \"token_type\": \"Bearer\", \"expires_in\": 3600}",
                        MediaType.APPLICATION_JSON));
    }

    void expectSearch(String token, String body) {
        server.expect(once(), requestTo(startsWith(SEARCH_URL)))
                .andExpect(method(HttpMethod.GET))
                .andExpect(header("Authorization", "Bearer " + token))
                .andRespond(withSuccess(body, MediaType.APPLICATION_JSON));
    }

    @Test
    void 앨범_검색_결과를_쓰기_요청_모양으로_바꾼다() {
        expectToken("t1");
        server.expect(requestTo(startsWith(SEARCH_URL)))
                .andExpect(queryParam("type", "album"))
                .andExpect(queryParam("limit", "10"))
                .andExpect(queryParam("q", "ok%20computer%20%26%20more"))
                .andRespond(withSuccess(ALBUMS, MediaType.APPLICATION_JSON));

        List<SpotifySearchResult> results = client.search(SpotifySearchType.ALBUM, "ok computer & more");

        ArtistRequest artist = new ArtistRequest("Radiohead", "artistSp", null);
        assertThat(results).containsExactly(
                new SpotifySearchResult(
                        artist,
                        new AlbumRequest("OK Computer", LocalDate.of(1997, 5, 21), "https://img/large", "albumSp"),
                        null),
                new SpotifySearchResult(artist, new AlbumRequest("Old", null, null, "oldSp"), null));
        server.verify();
    }

    @Test
    void 곡_검색_결과에는_앨범과_곡이_함께_담긴다() {
        expectToken("t1");
        expectSearch("t1", TRACKS);

        List<SpotifySearchResult> results = client.search(SpotifySearchType.TRACK, "airbag");

        assertThat(results).containsExactly(new SpotifySearchResult(
                new ArtistRequest("Radiohead", "artistSp", null),
                new AlbumRequest("OK Computer", LocalDate.of(1997, 5, 21), "https://img/large", "albumSp"),
                new TrackRequest("Airbag", 1, 284000, "trackSp")));
        server.verify();
    }

    @Test
    void 토큰은_만료_전까지_재사용하고_만료되면_새로_받는다() {
        expectToken("t1");
        expectSearch("t1", TRACKS);
        expectSearch("t1", TRACKS);
        expectToken("t2");
        expectSearch("t2", TRACKS);

        client.search(SpotifySearchType.TRACK, "a");
        clock.advance(Duration.ofMinutes(58));
        client.search(SpotifySearchType.TRACK, "b");
        clock.advance(Duration.ofMinutes(2));
        client.search(SpotifySearchType.TRACK, "c");

        server.verify();
    }

    @Test
    void Spotify가_실패하면_502() {
        expectToken("t1");
        server.expect(requestTo(startsWith(SEARCH_URL))).andRespond(withServerError());

        assertThatThrownBy(() -> client.search(SpotifySearchType.ALBUM, "a"))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_GATEWAY));
    }

    @Test
    void 시크릿이_없으면_호출하지_않고_503() {
        SpotifyClient unconfigured = new SpotifyClient(RestClient.create(), properties("", ""), clock);

        assertThatThrownBy(() -> unconfigured.search(SpotifySearchType.ALBUM, "a"))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE));
    }

    static final class MutableClock extends Clock {

        private Instant now;

        MutableClock(Instant now) {
            this.now = now;
        }

        void advance(Duration amount) {
            now = now.plus(amount);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }
    }
}
