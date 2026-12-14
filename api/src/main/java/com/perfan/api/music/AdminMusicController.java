package com.perfan.api.music;

import com.perfan.api.music.MusicWriteRequests.PlaylistCreateRequest;
import com.perfan.api.music.MusicWriteRequests.PlaylistItemRequest;
import com.perfan.api.music.MusicWriteRequests.PlaylistUpdateRequest;
import com.perfan.api.music.MusicWriteRequests.ReviewCreateRequest;
import com.perfan.api.music.MusicWriteRequests.ReviewUpdateRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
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
    private final PlaylistQueryService playlists;

    public AdminMusicController(
            MusicAdminService service, ReviewQueryRepository reviews, PlaylistQueryService playlists) {
        this.service = service;
        this.reviews = reviews;
        this.playlists = playlists;
    }

    @PostMapping("/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse createReview(@RequestBody @Valid ReviewCreateRequest request) {
        return savedReview(service.createReview(request));
    }

    @PutMapping("/reviews/{id}")
    public ReviewResponse updateReview(@PathVariable long id, @RequestBody @Valid ReviewUpdateRequest request) {
        service.updateReview(id, request);
        return savedReview(id);
    }

    @DeleteMapping("/reviews/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReview(@PathVariable long id) {
        service.deleteReview(id);
    }

    @PostMapping("/playlists")
    @ResponseStatus(HttpStatus.CREATED)
    public PlaylistDetailResponse createPlaylist(@RequestBody @Valid PlaylistCreateRequest request) {
        service.createPlaylist(request);
        return savedPlaylist(request.slug());
    }

    @PutMapping("/playlists/{slug}")
    public PlaylistDetailResponse updatePlaylist(
            @PathVariable String slug, @RequestBody @Valid PlaylistUpdateRequest request) {
        service.updatePlaylist(slug, request);
        return savedPlaylist(slug);
    }

    @PutMapping("/playlists/{slug}/items")
    public PlaylistDetailResponse replacePlaylistItems(
            @PathVariable String slug, @RequestBody @NotNull List<@Valid PlaylistItemRequest> items) {
        service.replacePlaylistItems(slug, items);
        return savedPlaylist(slug);
    }

    @DeleteMapping("/playlists/{slug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePlaylist(@PathVariable String slug) {
        service.deletePlaylist(slug);
    }

    private ReviewResponse savedReview(long id) {
        return reviews.findById(id).orElseThrow();
    }

    private PlaylistDetailResponse savedPlaylist(String slug) {
        return playlists.findBySlug(slug).orElseThrow();
    }
}