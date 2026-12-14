package com.perfan.api.music;

public record PlaylistSummaryResponse(
        String slug,
        String title,
        String description,
        String spotifyUrl,
        int trackCount) {
}
