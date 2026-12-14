package com.perfan.api.music.spotify;

import com.perfan.api.music.MusicWriteRequests.AlbumRequest;
import com.perfan.api.music.MusicWriteRequests.ArtistRequest;
import com.perfan.api.music.MusicWriteRequests.TrackRequest;

public record SpotifySearchResult(ArtistRequest artist, AlbumRequest album, TrackRequest track) {
}
