package com.perfan.api.music;

import com.perfan.api.music.MusicWriteRequests.CreditRequest;
import com.perfan.api.music.MusicWriteRequests.ReviewCreateRequest;
import com.perfan.api.music.MusicWriteRequests.ReviewUpdateRequest;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class MusicAdminService {

    private final MusicCatalog catalog;
    private final ReviewRepository reviews;

    public MusicAdminService(MusicCatalog catalog, ReviewRepository reviews) {
        this.catalog = catalog;
        this.reviews = reviews;
    }

    public long createReview(ReviewCreateRequest request) {
        String[] tags = toArray(request.tags());
        Review review = request.isTrackReview()
                ? Review.ofTrack(catalog.upsertTrack(request.artist(), request.album(), request.track()),
                        request.rating(), request.body(), tags)
                : Review.ofAlbum(catalog.upsertAlbum(request.artist(), request.album()),
                        request.rating(), request.body(), tags);
        review.describe(toArray(request.genres()), toCredits(request.credits()));
        return reviews.save(review).getId();
    }

    public void updateReview(long id, ReviewUpdateRequest request) {
        Review review = reviews.findById(id).orElseThrow(() -> notFound("평론을 찾을 수 없습니다"));
        if (!review.getVersion().equals(request.version())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "평론이 이미 수정됐습니다");
        }

        review.update(request.rating(), request.body(), toArray(request.tags()));
        review.describe(toArray(request.genres()), toCredits(request.credits()));
    }

    public void deleteReview(long id) {
        Review review = reviews.findById(id).orElseThrow(() -> notFound("평론을 찾을 수 없습니다"));
        reviews.delete(review);
    }

    private static String[] toArray(List<String> values) {
        return values.toArray(String[]::new);
    }

    private static List<Credit> toCredits(List<CreditRequest> credits) {
        return credits.stream()
                .map(credit -> new Credit(credit.role(), credit.name()))
                .toList();
    }

    private static ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }
}
