package com.perfan.api.music;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AlbumRepository extends JpaRepository<Album, Long> {

    Optional<Album> findByItunesId(String itunesId);

    @Query("SELECT a FROM Album a WHERE a.artist = :artist AND lower(a.title) = lower(:title) ORDER BY a.id LIMIT 1")
    Optional<Album> findByTitle(Artist artist, String title);

    @Query("""
            SELECT a FROM Album a
            WHERE a.artist = :artist AND lower(a.title) = lower(:title) AND a.itunesId IS NULL
            """)
    Optional<Album> findByTitleWithoutItunesId(Artist artist, String title);
}
