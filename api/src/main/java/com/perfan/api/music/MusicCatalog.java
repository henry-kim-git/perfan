package com.perfan.api.music;

import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import org.springframework.stereotype.Component;

@Component
public class MusicCatalog {

    static final Set<String> WORK_IDENTITY_CONSTRAINTS = Set.of(
            "uq_artist_itunes_id",
            "uq_artist_name_without_itunes",
            "uq_album_itunes_id",
            "uq_album_title_without_itunes",
            "uq_track_itunes_id",
            "uq_track_title_without_itunes");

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
                .orElseGet(() -> albumByTitle(upsertArtist(artist), album));
    }

    public Track upsertTrack(ArtistRequest artist, AlbumRequest album, TrackRequest track) {
        return findByItunesId(track.itunesId(), tracks::findByItunesId)
                .map(existing -> updated(existing, artist, album, track))
                .orElseGet(() -> createTrack(upsertArtist(artist), album, track));
    }

    private Track createTrack(Artist artist, AlbumRequest album, TrackRequest track) {
        Album trackAlbum = album == null ? null : albumOfTrack(artist, album);
        return findSaved(artist, trackAlbum, track)
                .map(existing -> identified(existing, track))
                .orElseGet(() -> tracks.save(new Track(
                        artist, trackAlbum, track.title(), track.trackNo(), track.durationMs(), track.itunesId())));
    }

    private Optional<Track> findSaved(Artist artist, Album album, TrackRequest track) {
        return track.itunesId() == null
                ? tracks.findByTitle(artist, album, track.title())
                : tracks.findByTitleWithoutItunesId(artist, album, track.title());
    }

    private Track identified(Track existing, TrackRequest track) {
        if (track.itunesId() != null) {
            existing.identifyBy(track.itunesId());
            existing.update(track.title(), track.trackNo(), track.durationMs());
        }
        return existing;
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
                .orElseGet(() -> albumByTitle(trackArtist, album));
    }

    private Album albumByTitle(Artist artist, AlbumRequest album) {
        return findSaved(artist, album)
                .map(existing -> identified(existing, album))
                .orElseGet(() -> albums.save(new Album(
                        artist, album.title(), album.releaseDate(), album.coverUrl(), album.itunesId())));
    }

    private Optional<Album> findSaved(Artist artist, AlbumRequest album) {
        return album.itunesId() == null
                ? albums.findByTitle(artist, album.title())
                : albums.findByTitleWithoutItunesId(artist, album.title());
    }

    private Album identified(Album existing, AlbumRequest album) {
        if (album.itunesId() == null) {
            return existing;
        }
        existing.identifyBy(album.itunesId());
        return updated(existing, album);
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
                    if (artist.itunesId() != null) {
                        existing.rename(artist.name());
                    }
                    existing.identifyBy(artist.itunesId());
                    return existing;
                })
                .orElseGet(() -> artists.save(new Artist(artist.name(), artist.itunesId(), artist.imageUrl())));
    }

    private Optional<Artist> findSaved(ArtistRequest artist) {
        return artist.itunesId() == null
                ? artists.findByName(artist.name())
                : artists.findByItunesId(artist.itunesId())
                        .or(() -> artists.findByNameWithoutItunesId(artist.name()));
    }

    private static <T> Optional<T> findByItunesId(String itunesId, Function<String, Optional<T>> finder) {
        return itunesId == null ? Optional.empty() : finder.apply(itunesId);
    }
}
