package com.perfan.api.music;

import com.perfan.api.common.PageResponse;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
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
    private static final int MAX_KEYWORD_LENGTH = 100;
    private static final int MIN_YEAR = 1900;
    private static final int MAX_YEAR = 2100;
    private static final String DEFAULT_RELATED_SIZE = "12";
    private static final int MAX_RELATED_SIZE = 24;

    private final ReviewQueryRepository reviews;

    public MusicController(ReviewQueryRepository reviews) {
        this.reviews = reviews;
    }

    @GetMapping("/reviews")
    public PageResponse<ReviewResponse> reviews(
            @RequestParam(required = false) @Pattern(regexp = ReviewType.PATTERN) String type,
            @RequestParam(required = false) String tag,
            @RequestParam(name = "q", required = false) @Size(max = MAX_KEYWORD_LENGTH) String keyword,
            @RequestParam(required = false) @Min(MIN_YEAR) @Max(MAX_YEAR) Integer year,
            @RequestParam(defaultValue = ReviewSort.DEFAULT_VALUE) @Pattern(regexp = ReviewSort.PATTERN) String sort,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(MAX_PAGE_SIZE) int size) {
        ReviewType reviewType = type == null ? null : ReviewType.from(type);
        ReviewCriteria criteria = new ReviewCriteria(reviewType, tag, keyword, year);
        return reviews.search(criteria, ReviewSort.from(sort), page, size);
    }

    @GetMapping("/release-years")
    public List<Integer> releaseYears() {
        return reviews.releaseYears();
    }

    @GetMapping("/reviews/{id}")
    public ReviewResponse review(@PathVariable long id) {
        return reviews.findById(id).orElseThrow(() -> notFound("평론을 찾을 수 없습니다"));
    }

    @GetMapping("/reviews/{id}/related")
    public List<ReviewResponse> relatedReviews(
            @PathVariable long id,
            @RequestParam(defaultValue = DEFAULT_RELATED_SIZE) @Min(1) @Max(MAX_RELATED_SIZE) int size) {
        review(id);
        return reviews.related(id, size);
    }

    private static ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }
}
