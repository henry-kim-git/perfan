package com.perfan.api.music.itunes;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

class ItunesClientTest {

    static final String SEARCH_URL = "https://itunes.apple.com/search";
    static final MediaType JAVASCRIPT = MediaType.parseMediaType("text/javascript;charset=utf-8");

    static final String ALBUMS = """
            {"resultCount": 2, "results": [
              {"wrapperType": "collection", "artistId": 657515, "collectionId": 1097861387, "artistName": "Radiohead",
               "collectionName": "OK Computer", "releaseDate": "1997-05-21T07:00:00Z", "primaryGenreName": "Alternative",
               "artworkUrl100": "https://img/a.png/100x100bb.jpg"},
              {"wrapperType": "collection", "artistId": 7, "collectionId": 8, "artistName": "A & B",
               "collectionName": "Duets"}
            ]}
            """;

    static final String SONGS = """
            {"resultCount": 1, "results": [
              {"wrapperType": "track", "artistId": 657515, "collectionId": 1097861387, "trackId": 1097861769,
               "artistName": "Radiohead", "collectionName": "OK Computer", "trackName": "Airbag",
               "trackNumber": 1, "trackTimeMillis": 284000, "primaryGenreName": "Alternative", "releaseDate": "1997-05-21T07:00:00Z",
               "artworkUrl100": "https://img/a.png/100x100bb.jpg"}
            ]}
            """;

    MockRestServiceServer server;
    ItunesClient client;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        client = new ItunesClient(builder.build());
    }

    @Test
    void 앨범_검색_결과를_쓰기_요청_모양으로_바꾼다() {
        server.expect(requestTo(startsWith(SEARCH_URL)))
                .andExpect(queryParam("term", "ok%20computer%20%26%20more"))
                .andExpect(queryParam("country", "us"))
                .andExpect(queryParam("media", "music"))
                .andExpect(queryParam("entity", "album"))
                .andExpect(queryParam("limit", "10"))
                .andRespond(withSuccess(ALBUMS, JAVASCRIPT));

        List<ItunesSearchResult> results = client.search(ItunesSearchType.ALBUM, "ok computer & more");

        assertThat(results).containsExactly(
                new ItunesSearchResult(
                        new ArtistRequest("Radiohead", "657515", null),
                        new AlbumRequest("OK Computer", LocalDate.of(1997, 5, 21),
                                "https://img/a.png/600x600bb.jpg", "1097861387"),
                        null,
                        "Alternative"),
                new ItunesSearchResult(
                        new ArtistRequest("A & B", null, null),
                        new AlbumRequest("Duets", null, null, "8"),
                        null,
                        null));
        server.verify();
    }

    @Test
    void 곡_검색_결과에는_앨범과_곡이_함께_담긴다() {
        server.expect(requestTo(startsWith(SEARCH_URL)))
                .andExpect(queryParam("entity", "song"))
                .andRespond(withSuccess(SONGS, JAVASCRIPT));

        List<ItunesSearchResult> results = client.search(ItunesSearchType.TRACK, "airbag");

        assertThat(results).containsExactly(new ItunesSearchResult(
                new ArtistRequest("Radiohead", "657515", null),
                new AlbumRequest("OK Computer", null,
                        "https://img/a.png/600x600bb.jpg", "1097861387"),
                new TrackRequest("Airbag", 1, 284000, "1097861769"),
                "Alternative"));
        server.verify();
    }

    @Test
    void 피처링_표기가_있는_아티스트는_itunesId를_버린다() {
        server.expect(requestTo(startsWith(SEARCH_URL))).andRespond(withSuccess("""
                {"results": [
                  {"artistId": 1, "collectionId": 2, "artistName": "A feat. B", "collectionName": "C"},
                  {"artistId": 3, "collectionId": 4, "artistName": "Daft Punk", "collectionName": "D"},
                  {"artistId": 5, "collectionId": 6, "artistName": "A x B", "collectionName": "E"},
                  {"artistId": 7, "collectionId": 8, "artistName": "A with B", "collectionName": "F"}
                ]}
                """, JAVASCRIPT));

        assertThat(client.search(ItunesSearchType.ALBUM, "a"))
                .extracting(result -> result.artist().itunesId())
                .containsExactly(null, "3", null, null);
    }

    @Test
    void 이름이_빠진_항목은_건너뛰고_이상한_날짜는_비운다() {
        server.expect(requestTo(startsWith(SEARCH_URL))).andRespond(withSuccess("""
                {"results": [
                  {"collectionName": "No Artist"},
                  {"artistName": "No Title"},
                  {"artistName": "A", "collectionName": "Short", "releaseDate": "1997"},
                  {"artistName": "A", "collectionName": "Odd", "releaseDate": "not-a-date!"}
                ]}
                """, JAVASCRIPT));

        assertThat(client.search(ItunesSearchType.ALBUM, "a"))
                .extracting(result -> result.album().title(), result -> result.album().releaseDate())
                .containsExactly(tuple("Short", null), tuple("Odd", null));
    }

    @Test
    void 결과_목록이_없으면_502() {
        server.expect(requestTo(startsWith(SEARCH_URL))).andRespond(withSuccess("{}", JAVASCRIPT));

        assertStatus(HttpStatus.BAD_GATEWAY);
    }

    @Test
    void 호출_한도를_넘으면_503() {
        server.expect(requestTo(startsWith(SEARCH_URL))).andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));

        assertStatus(HttpStatus.SERVICE_UNAVAILABLE);
    }

    @Test
    void 검색이_실패하면_502() {
        server.expect(requestTo(startsWith(SEARCH_URL))).andRespond(withServerError());

        assertStatus(HttpStatus.BAD_GATEWAY);
    }

    @Test
    void 응답을_읽지_못하면_502() {
        server.expect(requestTo(startsWith(SEARCH_URL))).andRespond(withSuccess("<html>", JAVASCRIPT));

        assertStatus(HttpStatus.BAD_GATEWAY);
    }

    void assertStatus(HttpStatus expected) {
        assertThatThrownBy(() -> client.search(ItunesSearchType.ALBUM, "a"))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(expected));
    }
}
