package com.perfan.api.music.itunes;

import java.util.Locale;

public enum ItunesSearchType {
    ALBUM("album"),
    TRACK("song");

    public static final String PATTERN = "album|track";

    private final String entity;

    ItunesSearchType(String entity) {
        this.entity = entity;
    }

    public static ItunesSearchType from(String value) {
        return valueOf(value.toUpperCase(Locale.ROOT));
    }

    String entity() {
        return entity;
    }
}
