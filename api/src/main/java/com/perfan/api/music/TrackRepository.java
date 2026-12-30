package com.perfan.api.music;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface TrackRepository extends JpaRepository<Track, Long> {

    Optional<Track> findByItunesId(String itunesId);

    @Query("""
            SELECT t FROM Track t
            WHERE t.artist = :artist AND lower(t.title) = lower(:title)
              AND ((:album IS NULL AND t.album IS NULL) OR t.album = :album)
            ORDER BY t.id LIMIT 1
            """)
    Optional<Track> findByTitle(Artist artist, Album album, String title);

    @Query("""
            SELECT t FROM Track t
            WHERE t.artist = :artist AND lower(t.title) = lower(:title)
              AND ((:album IS NULL AND t.album IS NULL) OR t.album = :album)
              AND t.itunesId IS NULL
            """)
    Optional<Track> findByTitleWithoutItunesId(Artist artist, Album album, String title);

    @Query("SELECT t FROM Track t JOIN FETCH t.artist WHERE t.itunesId IN :itunesIds")
    List<Track> findByItunesIdIn(Set<String> itunesIds);
}
