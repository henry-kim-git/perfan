package com.perfan.api.music;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public final class MusicWriteRequests {

    public static final String KEBAB_CASE = "^[a-z0-9]+(-[a-z0-9]+)*$";
    public static final String SPOTIFY_ID = "^[A-Za-z0-9]+$";

    private MusicWriteRequests() {
    }

    public record ArtistRequest(
            @NotBlank @Size(max = 200) String name,
            @Size(max = 64) @Pattern(regexp = SPOTIFY_ID) String spotifyId,
            @Size(max = 500) String imageUrl) {
    }

    public record AlbumRequest(
            @NotBlank @Size(max = 300) String title,
            LocalDate releaseDate,
            @Size(max = 500) String coverUrl,
            @Size(max = 64) @Pattern(regexp = SPOTIFY_ID) String spotifyId) {
    }

    public record TrackRequest(
            @NotBlank @Size(max = 300) String title,
            @Min(1) Integer trackNo,
            @Min(0) Integer durationMs,
            @Size(max = 64) @Pattern(regexp = SPOTIFY_ID) String spotifyId) {
    }

    public record ReviewCreateRequest(
            @NotNull @Valid ArtistRequest artist,
            @Valid AlbumRequest album,
            @Valid TrackRequest track,
            @Min(1) @Max(10) int rating,
            @NotNull String body,
            @NotNull List<@Pattern(regexp = KEBAB_CASE) @Size(max = 50) String> tags,
            @NotNull LocalDate listenedOn) {

        @AssertTrue(message = "album 또는 track 중 하나는 필요합니다")
        public boolean isTargetPresent() {
            return album != null || track != null;
        }

        public boolean isTrackReview() {
            return track != null;
        }
    }

    public record ReviewUpdateRequest(
            @Min(1) @Max(10) int rating,
            @NotNull String body,
            @NotNull List<@Pattern(regexp = KEBAB_CASE) @Size(max = 50) String> tags,
            @NotNull LocalDate listenedOn) {
    }

    public record PlaylistCreateRequest(
            @NotNull @Pattern(regexp = KEBAB_CASE) @Size(max = 100) String slug,
            @NotBlank @Size(max = 200) String title,
            @NotNull String description,
            @Size(max = 500) String spotifyUrl,
            int sortOrder) {
    }

    public record PlaylistUpdateRequest(
            @NotBlank @Size(max = 200) String title,
            @NotNull String description,
            @Size(max = 500) String spotifyUrl,
            int sortOrder) {
    }

    public record PlaylistItemRequest(
            Long trackId,
            @Valid ArtistRequest artist,
            @Valid AlbumRequest album,
            @Valid TrackRequest track,
            @Size(max = 500) String comment) {

        @AssertTrue(message = "trackId 또는 artist와 track 중 한쪽만 보내야 합니다")
        public boolean isSingleSongSource() {
            return isExistingTrack()
                    ? artist == null && album == null && track == null
                    : artist != null && track != null;
        }

        public boolean isExistingTrack() {
            return trackId != null;
        }
    }
}
