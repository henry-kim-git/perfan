package com.perfan.api.post;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "post_visibility")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PostVisibility {

    private static final ZoneId PUBLICATION_ZONE = ZoneId.of("Asia/Seoul");

    @Id
    @Column(length = 200)
    private String slug;

    @Column(nullable = false)
    private boolean visible;

    @Column(name = "published_at")
    private Instant publishedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public PostVisibility(String slug) {
        this.slug = slug;
        this.updatedAt = now();
    }

    public void changeVisible(boolean visible) {
        if (isFirstPublication(visible)) {
            this.publishedAt = now();
        }
        this.visible = visible;
        this.updatedAt = now();
    }

    public void changePublishedDate(LocalDate publishedDate) {
        this.publishedAt = publishedDate.atStartOfDay(PUBLICATION_ZONE).toInstant();
        this.updatedAt = now();
    }

    private boolean isFirstPublication(boolean visible) {
        return visible && publishedAt == null;
    }

    private static Instant now() {
        return Instant.now().truncatedTo(ChronoUnit.MICROS);
    }
}
