package com.perfan.api.music.spotify;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/spotify")
public class AdminSpotifyController {

    private final SpotifyClient spotify;

    public AdminSpotifyController(SpotifyClient spotify) {
        this.spotify = spotify;
    }

    @GetMapping("/search")
    public List<SpotifySearchResult> search(
            @RequestParam @Pattern(regexp = SpotifySearchType.PATTERN) String type,
            @RequestParam("q") @NotBlank String query) {
        return spotify.search(SpotifySearchType.from(type), query);
    }
}
