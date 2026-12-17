package com.perfan.api.music.musicbrainz;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.perfan.api.music.MusicWriteRequests.CreditRequest;
import com.perfan.api.music.ReviewType;
import java.time.Duration;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

class MusicBrainzClientTest {

    static final String BASE_URL = "https://musicbrainz.org/ws/2/";
    static final UUID MBID = UUID.fromString("0b6b4ba0-d36f-47bd-b4ea-6a5b91842d29");

    MockRestServiceServer server;
    MusicBrainzClient client;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        client = new MusicBrainzClient(builder.build(), new RequestThrottle(Duration.ZERO, () -> 0L, wait -> { }));
    }

    void respond(String path, String body) {
        server.expect(requestTo(startsWith(BASE_URL + path)))
                .andRespond(withSuccess(body, MediaType.APPLICATION_JSON));
    }

    @Test
    void 앨범은_release를_검색해_후보로_바꾼다() {
        server.expect(requestTo(startsWith(BASE_URL + "release?")))
                .andExpect(queryParam("query", "release%3A%22OK%20%5C%22Computer%5C%22%22%20AND%20artist%3A%22Radiohead%22"))
                .andExpect(queryParam("fmt", "json"))
                .andExpect(queryParam("limit", "10"))
                .andRespond(withSuccess("""
                        {"releases": [
                          {"id": "a", "title": "OK Computer", "date": "1997-05-21", "country": "GB",
                           "track-count": 12, "disambiguation": "remaster",
                           "artist-credit": [{"name": "Radiohead", "joinphrase": " & "}, {"name": "Guest"}]},
                          {"id": "b", "title": "OK Computer"}
                        ]}
                        """, MediaType.APPLICATION_JSON));

        assertThat(client.search(ReviewType.ALBUM, "Radiohead", "OK \"Computer\"")).containsExactly(
                new MusicBrainzCandidate("a", "OK Computer", "Radiohead & Guest", "1997-05-21", "GB", "12곡 · remaster"),
                new MusicBrainzCandidate("b", "OK Computer", "", null, null, ""));
        server.verify();
    }

    @Test
    void 곡은_recording을_검색해_첫_수록_앨범을_보여준다() {
        respond("recording?", """
                {"recordings": [
                  {"id": "r", "title": "Airbag", "first-release-date": "1997-05-21",
                   "artist-credit": [{"name": "Radiohead"}], "releases": [{"title": "OK Computer"}]}
                ]}
                """);

        assertThat(client.search(ReviewType.TRACK, "Radiohead", "Airbag")).containsExactly(
                new MusicBrainzCandidate("r", "Airbag", "Radiohead", "1997-05-21", null, "OK Computer"));
    }

    @Test
    void 앨범_상세는_릴리스와_곡과_작품의_참여자를_주요_역할부터_모은다() {
        respond("release/" + MBID, """
                {"genres": [{"name": "art rock", "count": 1}, {"name": "alternative rock", "count": 5}],
                 "release-group": {"genres": [{"name": "alternative rock", "count": 9}, {"name": "rock", "count": 2}]},
                 "relations": [
                   {"type": "engineer", "artist": {"name": "Jim"}},
                   {"type": "purchase for download", "url": {"resource": "https://x"}}
                 ],
                 "media": [{"tracks": [{"recording": {"relations": [
                   {"type": "instrument", "attributes": ["additional", "guitar"], "artist": {"name": "Ed"}},
                   {"type": "vocal", "attributes": ["lead vocals"], "artist": {"name": "Thom"}},
                   {"type": "producer", "attributes": ["co"], "artist": {"name": "Nigel"}},
                   {"type": "performance", "work": {"relations": [
                     {"type": "composer", "artist": {"name": "Thom"}}
                   ]}}
                 ]}}, {"recording": {"relations": [
                   {"type": "producer", "artist": {"name": "Nigel"}},
                   {"type": "instrument", "attributes": [], "artist": {"name": "Colin"}}
                 ]}}]}]
                }
                """);

        MusicBrainzDetails details = client.details(ReviewType.ALBUM, MBID);

        assertThat(details.genres()).containsExactly("alternative rock", "art rock", "rock");
        assertThat(details.credits()).containsExactly(
                new CreditRequest("producer", "Nigel"),
                new CreditRequest("composer", "Thom"),
                new CreditRequest("engineer", "Jim"),
                new CreditRequest("guitar", "Ed"),
                new CreditRequest("lead vocals", "Thom"),
                new CreditRequest("instrument", "Colin"));
    }

    @Test
    void 곡_상세는_recording_관계를_쓴다() {
        respond("recording/" + MBID, """
                {"genres": [{"name": "k-pop", "count": 1}], "relations": [
                  {"type": "arranger", "artist": {"name": "A"}},
                  {"type": "performance", "work": {"relations": [{"type": "lyricist", "artist": {"name": "IU"}}]}}
                ]}
                """);

        assertThat(client.details(ReviewType.TRACK, MBID)).isEqualTo(new MusicBrainzDetails(
                List.of("k-pop"),
                List.of(new CreditRequest("lyricist", "IU"), new CreditRequest("arranger", "A"))));
    }

    @Test
    void 저장_한도를_넘는_장르와_참여자는_자른다() {
        String genres = IntStream.range(0, 12)
                .mapToObj(i -> "{\"name\": \"g%d\", \"count\": 1}".formatted(i))
                .collect(Collectors.joining(","));
        String relations = IntStream.range(0, 32)
                .mapToObj(i -> "{\"type\": \"mix\", \"artist\": {\"name\": \"n%d\"}}".formatted(i))
                .collect(Collectors.joining(","));
        respond("recording/" + MBID, "{\"genres\": [" + genres + "], \"relations\": [" + relations + "]}");

        MusicBrainzDetails details = client.details(ReviewType.TRACK, MBID);

        assertThat(details.genres()).hasSize(10);
        assertThat(details.credits()).hasSize(30);
    }

    @Test
    void 호출_한도를_넘으면_503() {
        server.expect(requestTo(startsWith(BASE_URL))).andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));

        assertStatus(HttpStatus.SERVICE_UNAVAILABLE);
    }

    @Test
    void 호출이_실패하면_502() {
        server.expect(requestTo(startsWith(BASE_URL))).andRespond(withServerError());

        assertStatus(HttpStatus.BAD_GATEWAY);
    }

    @Test
    void 결과_목록이_없으면_502() {
        respond("release?", "{}");

        assertStatus(HttpStatus.BAD_GATEWAY);
    }

    void assertStatus(HttpStatus expected) {
        assertThatThrownBy(() -> client.search(ReviewType.ALBUM, "a", "b"))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(expected));
    }
}
