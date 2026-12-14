package com.perfan.api.music;

import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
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
        return findByItunesId(album.itunesId(), albums::findByItunesId)
                .map(existing -> {
                    existing.creditTo(creditedArtist(existing.getArtist(), artist));
                    return updated(existing, album);
                })
                .orElseGet(() -> createAlbum(upsertArtist(artist), album));
    }

    public Track upsertTrack(ArtistRequest artist, AlbumRequest album, TrackRequest track) {
        return findByItunesId(track.itunesId(), tracks::findByItunesId)
                .map(existing -> updated(existing, artist, album, track))
                .orElseGet(() -> createTrack(upsertArtist(artist), album, track));
    }

    private Track createTrack(Artist artist, AlbumRequest album, TrackRequest track) {
        return tracks.save(new Track(
                artist,
                album == null ? null : albumOfTrack(artist, album),
                track.title(),
                track.trackNo(),
                track.durationMs(),
                track.itunesId()));
    }

    private Track updated(Track existing, ArtistRequest artist, AlbumRequest album, TrackRequest track) {
        existing.creditTo(creditedArtist(existing.getArtist(), artist));
        existing.update(track.title(), track.trackNo(), track.durationMs());
        if (album != null) {
            if (existing.getAlbum() == null) {
                existing.attachTo(albumOfTrack(existing.getArtist(), album));
            } else if (isSameAlbum(existing.getAlbum(), album)) {
                updated(existing.getAlbum(), album);
            }
        }
        return existing;
    }

    private static boolean isSameAlbum(Album saved, AlbumRequest requested) {
        return Objects.equals(saved.getItunesId(), requested.itunesId())
                && (saved.getItunesId() != null || saved.getTitle().equals(requested.title()));
    }

    private Album albumOfTrack(Artist trackArtist, AlbumRequest album) {
        return findByItunesId(album.itunesId(), albums::findByItunesId)
                .map(existing -> updated(existing, album))
                .orElseGet(() -> createAlbum(trackArtist, album));
    }

    private Album createAlbum(Artist artist, AlbumRequest album) {
        return albums.save(new Album(
                artist, album.title(), album.releaseDate(), album.coverUrl(), album.itunesId()));
    }

    private Album updated(Album existing, AlbumRequest album) {
        existing.update(album.title(), album.releaseDate(), album.coverUrl());
        return existing;
    }

    private Artist creditedArtist(Artist current, ArtistRequest requested) {
        if (current.isIdentifiedBy(requested.itunesId())) {
            current.rename(requested.name());
            return current;
        }
        return current.getName().equals(requested.name()) ? current : upsertArtist(requested);
    }

    private Artist upsertArtist(ArtistRequest artist) {
        return findSaved(artist)
                .map(existing -> {
                    existing.rename(artist.name());
                    existing.identifyBy(artist.itunesId());
                    return existing;
                })
                .orElseGet(() -> artists.save(new Artist(artist.name(), artist.itunesId(), artist.imageUrl())));
    }

    private Optional<Artist> findSaved(ArtistRequest artist) {
        return artist.itunesId() == null
                ? artists.findFirstByNameOrderById(artist.name())
                : artists.findByItunesId(artist.itunesId())
                        .or(() -> artists.findFirstByNameAndItunesIdIsNullOrderById(artist.name()));
    }

    private static <T> Optional<T> findByItunesId(String itunesId, Function<String, Optional<T>> finder) {
        return itunesId == null ? Optional.empty() : finder.apply(itunesId);
    }
}
