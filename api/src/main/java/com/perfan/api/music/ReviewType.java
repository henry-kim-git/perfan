package com.perfan.api.music;

import java.util.Locale;

public enum ReviewType {
    ALBUM("r.album_id IS NOT NULL"),
    TRACK("r.track_id IS NOT NULL");

    public static final String PATTERN = "album|track";

    private final String sqlCondition;

    ReviewType(String sqlCondition) {
        this.sqlCondition = sqlCondition;
    }

    public static ReviewType from(String value) {
        return valueOf(value.toUpperCase(Locale.ROOT));
    }

    public String value() {
        return name().toLowerCase(Locale.ROOT);
    }

    String sqlCondition() {
        return sqlCondition;
    }
}
