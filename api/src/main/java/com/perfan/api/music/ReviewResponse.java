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
        List<String> genres,
        List<Credit> credits,
        LocalDate listenedOn,
        Target target) {

    public record Target(
            String title,
            String artistName,
            String coverUrl,
            String itunesId,
            String albumTitle,
            LocalDate releaseDate) {
    }
}
