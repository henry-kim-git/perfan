package com.perfan.api.music;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArtistRepository extends JpaRepository<Artist, Long> {

    Optional<Artist> findByItunesId(String itunesId);

    Optional<Artist> findFirstByNameAndItunesIdIsNullOrderById(String name);

    Optional<Artist> findFirstByNameOrderById(String name);
}
