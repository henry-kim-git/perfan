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
    public static final String ITUNES_ID = "^[0-9]+$";

    private static final int MAX_GENRES = 10;
    private static final int MAX_CREDITS = 30;

    private MusicWriteRequests() {
    }

    public record ArtistRequest(
            @NotBlank @Size(max = 200) String name,
            @Size(max = 64) @Pattern(regexp = ITUNES_ID) String itunesId,
            @Size(max = 500) String imageUrl) {
    }

    public record AlbumRequest(
            @NotBlank @Size(max = 300) String title,
            LocalDate releaseDate,
            @Size(max = 500) String coverUrl,
            @Size(max = 64) @Pattern(regexp = ITUNES_ID) String itunesId) {
    }

    public record TrackRequest(
            @NotBlank @Size(max = 300) String title,
            @Min(1) Integer trackNo,
            @Min(0) Integer durationMs,
            @Size(max = 64) @Pattern(regexp = ITUNES_ID) String itunesId) {
    }

    public record CreditRequest(
            @NotBlank @Size(max = 50) String role,
            @NotBlank @Size(max = 200) String name) {
    }

    public record ReviewCreateRequest(
            @NotNull @Valid ArtistRequest artist,
            @Valid AlbumRequest album,
            @Valid TrackRequest track,
            @Min(0) @Max(100) int rating,
            @NotNull String body,
            @NotNull List<@Pattern(regexp = KEBAB_CASE) @Size(max = 50) String> tags,
            @NotNull @Size(max = MAX_GENRES) List<@NotBlank @Size(max = 50) String> genres,
            @NotNull @Size(max = MAX_CREDITS) List<@NotNull @Valid CreditRequest> credits,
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
            @Min(0) @Max(100) int rating,
            @NotNull String body,
            @NotNull List<@Pattern(regexp = KEBAB_CASE) @Size(max = 50) String> tags,
            @NotNull @Size(max = MAX_GENRES) List<@NotBlank @Size(max = 50) String> genres,
            @NotNull @Size(max = MAX_CREDITS) List<@NotNull @Valid CreditRequest> credits,
            @NotNull LocalDate listenedOn) {
    }
}
