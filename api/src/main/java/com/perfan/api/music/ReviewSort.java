package com.perfan.api.music;

import java.util.Locale;

public enum ReviewSort {
    LISTENED("r.listened_on DESC"),
    RATING_DESC("r.rating DESC"),
    RATING_ASC("r.rating ASC"),
    RELEASED("COALESCE(a.release_date, ta.release_date) DESC NULLS LAST"),
    TITLE("LOWER(COALESCE(a.title, t.title))");

    public static final String PATTERN = "listened|rating-desc|rating-asc|released|title";
    public static final String DEFAULT_VALUE = "listened";

    private final String ordering;

    ReviewSort(String ordering) {
        this.ordering = ordering;
    }

    public static ReviewSort from(String value) {
        return valueOf(value.toUpperCase(Locale.ROOT).replace('-', '_'));
    }

    String orderByClause() {
        return " ORDER BY " + ordering + ", r.id DESC";
    }
}
