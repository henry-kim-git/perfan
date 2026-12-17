package com.perfan.api.music;

public record ReviewCriteria(ReviewType type, String tag, String keyword, Integer releaseYear) {

    public ReviewCriteria {
        keyword = keyword == null || keyword.isBlank() ? null : keyword.strip();
    }

    String containsPattern() {
        String literal = keyword.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
        return "%" + literal + "%";
    }
}
