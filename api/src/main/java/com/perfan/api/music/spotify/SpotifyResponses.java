package com.perfan.api.music.spotify;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

final class SpotifyResponses {

    private static final String DAY_PRECISION = "day";

    private SpotifyResponses() {
    }

    record Token(
            @JsonProperty("access_token") String accessToken,
            @JsonProperty("expires_in") long expiresInSeconds) {
    }

    record Search(Page<Album> albums, Page<Track> tracks) {

        List<SpotifySearchResult> results(SpotifySearchType type) {
            return switch (type) {
                case ALBUM -> albums.items().stream().map(album -> album.toResult()).toList();
                case TRACK -> tracks.items().stream().map(track -> track.toResult()).toList();
            };
        }
    }

    record Page<T>(List<T> items) {
    }

    record Artist(String id, String name) {

        static ArtistRequest primaryOf(List<Artist> artists) {
            Artist primary = artists.getFirst();
            return new ArtistRequest(primary.name(), primary.id(), null);
        }
    }

    record Image(String url, Integer width) {

        static String largestUrlOf(List<Image> images) {
            return images.stream()
                    .max(Comparator.comparingInt(image -> image.width() == null ? 0 : image.width()))
                    .map(image -> image.url())
                    .orElse(null);
        }
    }

    record Album(
            String id,
            String name,
            @JsonProperty("release_date") String releaseDate,
            @JsonProperty("release_date_precision") String releaseDatePrecision,
            List<Image> images,
            List<Artist> artists) {

        SpotifySearchResult toResult() {
            return new SpotifySearchResult(Artist.primaryOf(artists), toRequest(), null);
        }

        AlbumRequest toRequest() {
            return new AlbumRequest(name, exactReleaseDate(), Image.largestUrlOf(images), id);
        }

        private LocalDate exactReleaseDate() {
            return DAY_PRECISION.equals(releaseDatePrecision) ? LocalDate.parse(releaseDate) : null;
        }
    }

    record Track(
            String id,
            String name,
            @JsonProperty("track_number") Integer trackNumber,
            @JsonProperty("duration_ms") Integer durationMs,
            Album album,
            List<Artist> artists) {

        SpotifySearchResult toResult() {
            return new SpotifySearchResult(
                    Artist.primaryOf(artists),
                    album.toRequest(),
                    new TrackRequest(name, trackNumber, durationMs, id));
        }
    }
}
