package com.perfan.api.music;

import com.perfan.api.common.PageResponse;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/music")
public class MusicController {

    private static final int MAX_PAGE_SIZE = 50;

    private final ReviewQueryRepository reviews;
    private final PlaylistQueryService playlists;

    public MusicController(ReviewQueryRepository reviews, PlaylistQueryService playlists) {
        this.reviews = reviews;
        this.playlists = playlists;
    }

    @GetMapping("/reviews")
    public PageResponse<ReviewResponse> reviews(
            @RequestParam(required = false) @Pattern(regexp = ReviewType.PATTERN) String type,
            @RequestParam(required = false) String tag,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(MAX_PAGE_SIZE) int size) {
        ReviewType reviewType = type == null ? null : ReviewType.from(type);
        return reviews.search(reviewType, tag, page, size);
    }

    @GetMapping("/reviews/{id}")
    public ReviewResponse review(@PathVariable long id) {
        return reviews.findById(id).orElseThrow(() -> notFound("평론을 찾을 수 없습니다"));
    }

    @GetMapping("/playlists")
    public List<PlaylistSummaryResponse> playlists() {
        return playlists.findAll();
    }

    @GetMapping("/playlists/{slug}")
    public PlaylistDetailResponse playlist(@PathVariable String slug) {
        return playlists.findBySlug(slug).orElseThrow(() -> notFound("플레이리스트를 찾을 수 없습니다"));
    }

    private static ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }
}
