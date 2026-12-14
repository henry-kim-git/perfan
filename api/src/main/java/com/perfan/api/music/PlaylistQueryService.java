package com.perfan.api.music;

import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PlaylistQueryService {

    private final PlaylistRepository playlists;

    public PlaylistQueryService(PlaylistRepository playlists) {
        this.playlists = playlists;
    }

    public List<PlaylistSummaryResponse> findAll() {
        return playlists.findAllSummaries();
    }

    public Optional<PlaylistDetailResponse> findBySlug(String slug) {
        return playlists.findWithItemsBySlug(slug).map(PlaylistDetailResponse::from);
    }
}
