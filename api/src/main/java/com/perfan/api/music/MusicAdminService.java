package com.perfan.api.music;

import com.perfan.api.music.MusicWriteRequests.PlaylistCreateRequest;
import com.perfan.api.music.MusicWriteRequests.PlaylistItemRequest;
import com.perfan.api.music.MusicWriteRequests.PlaylistUpdateRequest;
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

    private static final int FIRST_POSITION = 1;

    private final MusicCatalog catalog;
    private final ReviewRepository reviews;
    private final PlaylistRepository playlists;

    public MusicAdminService(MusicCatalog catalog, ReviewRepository reviews, PlaylistRepository playlists) {
        this.catalog = catalog;
        this.reviews = reviews;
        this.playlists = playlists;
    }

    public long createReview(ReviewCreateRequest request) {
        String[] tags = request.tags().toArray(String[]::new);
        Review review = request.isTrackReview()
                ? Review.ofTrack(catalog.upsertTrack(request.artist(), request.album(), request.track()),
                        request.rating(), request.body(), tags, request.listenedOn())
                : Review.ofAlbum(catalog.upsertAlbum(request.artist(), request.album()),
                        request.rating(), request.body(), tags, request.listenedOn());
        return reviews.save(review).getId();
    }

    public void updateReview(long id, ReviewUpdateRequest request) {
        Review review = reviews.findById(id).orElseThrow(() -> notFound("평론을 찾을 수 없습니다"));
        review.update(request.rating(), request.body(), request.tags().toArray(String[]::new), request.listenedOn());
    }

    public void deleteReview(long id) {
        Review review = reviews.findById(id).orElseThrow(() -> notFound("평론을 찾을 수 없습니다"));
        reviews.delete(review);
    }

    public void createPlaylist(PlaylistCreateRequest request) {
        if (playlists.existsBySlug(request.slug())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 있는 플레이리스트 slug입니다");
        }
        playlists.save(new Playlist(
                request.slug(), request.title(), request.description(), request.spotifyUrl(), request.sortOrder()));
    }

    public void updatePlaylist(String slug, PlaylistUpdateRequest request) {
        findPlaylist(slug).update(request.title(), request.description(), request.spotifyUrl(), request.sortOrder());
    }

    public void replacePlaylistItems(String slug, List<PlaylistItemRequest> requests) {
        Playlist playlist = findPlaylist(slug);
        playlist.clearItems();
        int position = FIRST_POSITION;
        for (PlaylistItemRequest request : requests) {
            playlist.addItem(trackOf(request), position++, request.comment());
        }
    }

    public void deletePlaylist(String slug) {
        playlists.delete(findPlaylist(slug));
    }

    private Track trackOf(PlaylistItemRequest request) {
        if (!request.isExistingTrack()) {
            return catalog.upsertTrack(request.artist(), request.album(), request.track());
        }
        return catalog.findTrack(request.trackId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "곡을 찾을 수 없습니다"));
    }

    private Playlist findPlaylist(String slug) {
        return playlists.findBySlug(slug).orElseThrow(() -> notFound("플레이리스트를 찾을 수 없습니다"));
    }

    private static ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }
}
