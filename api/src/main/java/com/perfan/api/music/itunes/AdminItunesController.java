package com.perfan.api.music.itunes;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/itunes")
public class AdminItunesController {

    private final ItunesClient itunes;
    private final SavedMusicValues savedValues;

    public AdminItunesController(ItunesClient itunes, SavedMusicValues savedValues) {
        this.itunes = itunes;
        this.savedValues = savedValues;
    }

    @GetMapping("/search")
    public List<ItunesSearchResult> search(
            @RequestParam @Pattern(regexp = ItunesSearchType.PATTERN) String type,
            @RequestParam("q") @NotBlank String query) {
        return itunes.search(ItunesSearchType.from(type), query).stream()
                .map(savedValues::applyTo)
                .toList();
    }
}
