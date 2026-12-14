package com.perfan.api.music.itunes;

import com.perfan.api.music.Album;
import com.perfan.api.music.AlbumRepository;
import com.perfan.api.music.Artist;
import com.perfan.api.music.ArtistRepository;
import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;
import com.perfan.api.music.Track;
import com.perfan.api.music.TrackRepository;
import java.util.Objects;
import java.util.Optional;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Transactional(readOnly = true)
public class SavedMusicValues {

    private final ArtistRepository artists;
    private final AlbumRepository albums;
    private final TrackRepository tracks;

    public SavedMusicValues(ArtistRepository artists, AlbumRepository albums, TrackRepository tracks) {
        this.artists = artists;
        this.albums = albums;
        this.tracks = tracks;
    }

    public ItunesSearchResult applyTo(ItunesSearchResult result) {
        Optional<Track> track = Optional.ofNullable(result.track())
                .map(found -> found.itunesId())
                .flatMap(tracks::findByItunesId);
        Optional<Album> album = Optional.ofNullable(result.album())
                .map(found -> found.itunesId())
                .flatMap(albums::findByItunesId);
        return new ItunesSearchResult(
                artistOf(result, track, album),
                album.map(saved -> albumOf(saved, result.album())).orElse(result.album()),
                track.map(saved -> trackOf(saved, result.track())).orElse(result.track()));
    }

    private ArtistRequest artistOf(ItunesSearchResult result, Optional<Track> track, Optional<Album> album) {
        ArtistRequest found = result.artist();
        Optional<Artist> credited = result.track() == null
                ? album.map(saved -> saved.getArtist())
                : track.map(saved -> saved.getArtist());
        String name = credited
                .filter(artist -> Objects.equals(artist.getItunesId(), found.itunesId()))
                .or(() -> Optional.ofNullable(found.itunesId()).flatMap(artists::findByItunesId))
                .map(artist -> artist.getName())
                .orElse(found.name());
        return new ArtistRequest(name, found.itunesId(), found.imageUrl());
    }

    private static AlbumRequest albumOf(Album saved, AlbumRequest found) {
        return new AlbumRequest(
                saved.getTitle(),
                savedOrFound(saved.getReleaseDate(), found.releaseDate()),
                savedOrFound(saved.getCoverUrl(), found.coverUrl()),
                saved.getItunesId());
    }

    private static TrackRequest trackOf(Track saved, TrackRequest found) {
        return new TrackRequest(
                saved.getTitle(),
                savedOrFound(saved.getTrackNo(), found.trackNo()),
                savedOrFound(saved.getDurationMs(), found.durationMs()),
                saved.getItunesId());
    }

    private static <T> T savedOrFound(T saved, T found) {
        return saved != null ? saved : found;
    }
}
