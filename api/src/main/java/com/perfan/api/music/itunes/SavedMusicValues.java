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
                album.map(saved -> albumOf(saved)).orElse(result.album()),
                track.map(saved -> trackOf(saved)).orElse(result.track()));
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

    private static AlbumRequest albumOf(Album album) {
        return new AlbumRequest(album.getTitle(), album.getReleaseDate(), album.getCoverUrl(), album.getItunesId());
    }

    private static TrackRequest trackOf(Track track) {
        return new TrackRequest(track.getTitle(), track.getTrackNo(), track.getDurationMs(), track.getItunesId());
    }
}
