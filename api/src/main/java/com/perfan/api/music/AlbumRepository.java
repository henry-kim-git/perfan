package com.perfan.api.music;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlbumRepository extends JpaRepository<Album, Long> {

    Optional<Album> findBySpotifyId(String spotifyId);
}
