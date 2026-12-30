package com.perfan.api.music;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ArtistRepository extends JpaRepository<Artist, Long> {

    Optional<Artist> findByItunesId(String itunesId);

    @Query("SELECT a FROM Artist a WHERE lower(a.name) = lower(:name) AND a.itunesId IS NULL ORDER BY a.id LIMIT 1")
    Optional<Artist> findByNameWithoutItunesId(String name);

    @Query("SELECT a FROM Artist a WHERE lower(a.name) = lower(:name) ORDER BY a.id LIMIT 1")
    Optional<Artist> findByName(String name);

    List<Artist> findByItunesIdIn(Set<String> itunesIds);
}
