package com.perfan.api.music.itunes;

import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;

public record ItunesSearchResult(ArtistRequest artist, AlbumRequest album, TrackRequest track, String genre) {
}
