package com.perfan.api.music;

import java.time.LocalDate;
import java.util.List;

public record ReviewResponse(
        long id,
        String type,
        int rating,
        double stars,
        String body,
        List<String> tags,
        LocalDate listenedOn,
        Target target) {

    public record Target(
            String title,
            String artistName,
            String coverUrl,
            String spotifyId,
            String albumTitle,
            LocalDate releaseDate) {
    }
}
