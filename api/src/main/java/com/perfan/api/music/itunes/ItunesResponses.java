package com.perfan.api.music.itunes;

import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.regex.Pattern;

final class ItunesResponses {

    private static final Pattern COMBINED_ARTIST_NAME = Pattern.compile(
            " & |, | x | × | with | vs\\.? |\\b(feat\\.|ft\\.|featuring )", Pattern.CASE_INSENSITIVE);
    private static final int DATE_LENGTH = 10;
    private static final String THUMBNAIL_SIZE = "100x100bb";
    private static final String COVER_SIZE = "600x600bb";

    private ItunesResponses() {
    }

    record Search(List<Item> results) {
    }

    record Item(
            Long artistId,
            Long collectionId,
            Long trackId,
            String artistName,
            String collectionName,
            String trackName,
            Integer trackNumber,
            Integer trackTimeMillis,
            String releaseDate,
            String artworkUrl100,
            String primaryGenreName) {

        boolean isUsable(ItunesSearchType type) {
            String title = type == ItunesSearchType.TRACK ? trackName : collectionName;
            return artistName != null && title != null;
        }

        ItunesSearchResult toResult(ItunesSearchType type) {
            boolean isTrack = type == ItunesSearchType.TRACK;
            return new ItunesSearchResult(
                    toArtist(),
                    collectionName == null ? null : toAlbum(isTrack ? null : date(releaseDate)),
                    isTrack ? toTrack() : null,
                    primaryGenreName);
        }

        private ArtistRequest toArtist() {
            boolean combined = COMBINED_ARTIST_NAME.matcher(artistName).find();
            return new ArtistRequest(artistName, combined ? null : text(artistId), null);
        }

        private AlbumRequest toAlbum(LocalDate albumReleaseDate) {
            return new AlbumRequest(
                    collectionName,
                    albumReleaseDate,
                    artworkUrl100 == null ? null : artworkUrl100.replace(THUMBNAIL_SIZE, COVER_SIZE),
                    text(collectionId));
        }

        private TrackRequest toTrack() {
            return new TrackRequest(trackName, trackNumber, trackTimeMillis, text(trackId));
        }

        private static LocalDate date(String timestamp) {
            if (timestamp == null || timestamp.length() < DATE_LENGTH) {
                return null;
            }
            try {
                return LocalDate.parse(timestamp.substring(0, DATE_LENGTH));
            } catch (DateTimeParseException e) {
                return null;
            }
        }

        private static String text(Long id) {
            return id == null ? null : id.toString();
        }
    }
}
