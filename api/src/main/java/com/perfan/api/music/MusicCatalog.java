package com.perfan.api.music;

import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;
import java.util.Optional;
import java.util.function.Function;
import java.util.function.Supplier;
import org.springframework.stereotype.Component;

@Component
public class MusicCatalog {

    private final ArtistRepository artists;
    private final AlbumRepository albums;
    private final TrackRepository tracks;

    public MusicCatalog(ArtistRepository artists, AlbumRepository albums, TrackRepository tracks) {
        this.artists = artists;
        this.albums = albums;
        this.tracks = tracks;
    }

    public Album upsertAlbum(ArtistRequest artist, AlbumRequest album) {
        return findOrCreate(album.spotifyId(), albums::findBySpotifyId, () -> albums.save(new Album(
                upsertArtist(artist), album.title(), album.releaseDate(), album.coverUrl(), album.spotifyId())));
    }

    public Track upsertTrack(ArtistRequest artist, AlbumRequest album, TrackRequest track) {
        return findOrCreate(track.spotifyId(), tracks::findBySpotifyId, () -> tracks.save(new Track(
                upsertArtist(artist),
                album == null ? null : upsertAlbum(artist, album),
                track.title(),
                track.trackNo(),
                track.durationMs(),
                track.spotifyId())));
    }

    public Optional<Track> findTrack(long id) {
        return tracks.findById(id);
    }

    private Artist upsertArtist(ArtistRequest artist) {
        return findOrCreate(artist.spotifyId(), artists::findBySpotifyId,
                () -> artists.save(new Artist(artist.name(), artist.spotifyId(), artist.imageUrl())));
    }

    private static <T> T findOrCreate(String spotifyId, Function<String, Optional<T>> finder, Supplier<T> creator) {
        if (spotifyId == null) {
            return creator.get();
        }
        return finder.apply(spotifyId).orElseGet(creator);
    }
}
