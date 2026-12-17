package com.perfan.api.music.musicbrainz;

public record MusicBrainzCandidate(
        String mbid, String title, String artist, String date, String country, String detail) {
}
