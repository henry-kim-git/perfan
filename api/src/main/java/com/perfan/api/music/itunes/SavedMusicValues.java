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
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;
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

    public List<ItunesSearchResult> applyTo(List<ItunesSearchResult> results) {
        Map<String, Track> savedTracks = savedTracks(trackIds(results));
        Map<String, Album> savedAlbums = savedAlbums(albumIds(results));
        Map<String, Artist> savedArtists = savedArtists(artistIds(results));
        return results.stream()
                .map(result -> applyTo(result, savedTracks, savedAlbums, savedArtists))
                .toList();
    }

    private static Set<String> trackIds(List<ItunesSearchResult> results) {
        return distinctIds(results.stream()
                .map(result -> result.track())
                .filter(Objects::nonNull)
                .map(found -> found.itunesId()));
    }

    private static Set<String> albumIds(List<ItunesSearchResult> results) {
        return distinctIds(results.stream()
                .map(result -> result.album())
                .filter(Objects::nonNull)
                .map(found -> found.itunesId()));
    }

    private static Set<String> artistIds(List<ItunesSearchResult> results) {
        return distinctIds(results.stream().map(result -> result.artist().itunesId()));
    }

    private static Set<String> distinctIds(Stream<String> itunesIds) {
        return itunesIds.filter(Objects::nonNull).collect(Collectors.toSet());
    }

    private Map<String, Track> savedTracks(Set<String> itunesIds) {
        return tracks.findByItunesIdIn(itunesIds).stream()
                .collect(Collectors.toMap(track -> track.getItunesId(), Function.identity()));
    }

    private Map<String, Album> savedAlbums(Set<String> itunesIds) {
        return albums.findByItunesIdIn(itunesIds).stream()
                .collect(Collectors.toMap(album -> album.getItunesId(), Function.identity()));
    }

    private Map<String, Artist> savedArtists(Set<String> itunesIds) {
        return artists.findByItunesIdIn(itunesIds).stream()
                .collect(Collectors.toMap(artist -> artist.getItunesId(), Function.identity()));
    }

    private ItunesSearchResult applyTo(
            ItunesSearchResult result,
            Map<String, Track> savedTracks,
            Map<String, Album> savedAlbums,
            Map<String, Artist> savedArtists) {
        Optional<Track> track = Optional.ofNullable(result.track())
                .map(found -> found.itunesId())
                .map(itunesId -> savedTracks.get(itunesId));
        Optional<Album> album = Optional.ofNullable(result.album())
                .map(found -> found.itunesId())
                .map(itunesId -> savedAlbums.get(itunesId));
        return new ItunesSearchResult(
                artistOf(result, track, album, savedArtists),
                album.map(saved -> albumOf(saved, result.album())).orElse(result.album()),
                track.map(saved -> trackOf(saved, result.track())).orElse(result.track()),
                result.genre());
    }

    private static ArtistRequest artistOf(
            ItunesSearchResult result,
            Optional<Track> track,
            Optional<Album> album,
            Map<String, Artist> savedArtists) {
        ArtistRequest found = result.artist();
        Optional<Artist> credited = result.track() == null
                ? album.map(saved -> saved.getArtist())
                : track.map(saved -> saved.getArtist());
        return credited
                .filter(artist -> found.itunesId() == null || found.itunesId().equals(artist.getItunesId()))
                .or(() -> Optional.ofNullable(found.itunesId()).map(itunesId -> savedArtists.get(itunesId)))
                .map(artist -> new ArtistRequest(artist.getName(), artist.getItunesId(), found.imageUrl()))
                .orElse(found);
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
