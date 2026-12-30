package com.perfan.api.music;

import com.perfan.api.common.UniqueViolations;
import com.perfan.api.music.MusicWriteRequests.ReviewCreateRequest;
import com.perfan.api.music.MusicWriteRequests.ReviewUpdateRequest;
import com.perfan.api.web.WebCacheRevalidator;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/music")
public class AdminMusicController {

    private final MusicAdminService service;
    private final ReviewQueryRepository reviews;

    private final WebCacheRevalidator revalidator;

    public AdminMusicController(MusicAdminService service, ReviewQueryRepository reviews,
            WebCacheRevalidator revalidator) {
        this.service = service;
        this.reviews = reviews;
        this.revalidator = revalidator;
    }

    @PostMapping("/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse createReview(@RequestBody @Valid ReviewCreateRequest request) {
        long id = UniqueViolations.retryingOn(
                MusicCatalog.WORK_IDENTITY_CONSTRAINTS, () -> service.createReview(request));
        revalidator.revalidateMusicReviews();
        return savedReview(id);
    }

    @PutMapping("/reviews/{id}")
    public ReviewResponse updateReview(@PathVariable long id, @RequestBody @Valid ReviewUpdateRequest request) {
        service.updateReview(id, request);
        revalidator.revalidateMusicReviews();
        return savedReview(id);
    }

    @DeleteMapping("/reviews/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReview(@PathVariable long id) {
        service.deleteReview(id);
        revalidator.revalidateDeletedMusicReview(id);
    }

    @GetMapping("/vibes")
    public List<VibeResponse> vibes() {
        return reviews.vibes();
    }

    private ReviewResponse savedReview(long id) {
        return reviews.findById(id).orElseThrow();
    }
}
