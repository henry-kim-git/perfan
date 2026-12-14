package com.perfan.api.music;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface PlaylistRepository extends JpaRepository<Playlist, Long> {

    @Query("""
            SELECT new com.perfan.api.music.PlaylistSummaryResponse(
                p.slug, p.title, p.description, p.spotifyUrl, SIZE(p.items))
            FROM Playlist p
            ORDER BY p.sortOrder, p.id
            """)
    List<PlaylistSummaryResponse> findAllSummaries();

    boolean existsBySlug(String slug);

    Optional<Playlist> findBySlug(String slug);

    @EntityGraph(attributePaths = {"items", "items.track", "items.track.artist", "items.track.album"})
    Optional<Playlist> findWithItemsBySlug(String slug);
}
