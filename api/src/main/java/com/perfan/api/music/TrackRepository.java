package com.perfan.api.music;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TrackRepository extends JpaRepository<Track, Long> {

    Optional<Track> findBySpotifyId(String spotifyId);
}
