package com.perfan.api.music.spotify;

import java.util.Locale;

public enum SpotifySearchType {
    ALBUM,
    TRACK;

    public static final String PATTERN = "album|track";

    public static SpotifySearchType from(String value) {
        return valueOf(value.toUpperCase(Locale.ROOT));
    }

    String apiValue() {
        return name().toLowerCase(Locale.ROOT);
    }
}
