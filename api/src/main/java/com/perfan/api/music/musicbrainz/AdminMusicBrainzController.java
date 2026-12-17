package com.perfan.api.music.musicbrainz;

import com.perfan.api.music.ReviewType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/musicbrainz")
public class AdminMusicBrainzController {

    private static final int MAX_NAME_LENGTH = 300;

    private final MusicBrainzClient musicBrainz;

    public AdminMusicBrainzController(MusicBrainzClient musicBrainz) {
        this.musicBrainz = musicBrainz;
    }

    @GetMapping("/search")
    public List<MusicBrainzCandidate> search(
            @RequestParam @Pattern(regexp = ReviewType.PATTERN) String type,
            @RequestParam @NotBlank @Size(max = MAX_NAME_LENGTH) String artist,
            @RequestParam @NotBlank @Size(max = MAX_NAME_LENGTH) String title) {
        return musicBrainz.search(ReviewType.from(type), artist, title);
    }

    @GetMapping("/{type}/{mbid}")
    public MusicBrainzDetails details(
            @PathVariable @Pattern(regexp = ReviewType.PATTERN) String type,
            @PathVariable UUID mbid) {
        return musicBrainz.details(ReviewType.from(type), mbid);
    }
}
