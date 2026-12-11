package com.perfan.api.post;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "post_visibility")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PostVisibility {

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
        this.updatedAt = Instant.now();
    }

    public void changeVisible(boolean visible) {
        if (isFirstPublication(visible)) {
            this.publishedAt = Instant.now();
        }
        this.visible = visible;
        this.updatedAt = Instant.now();
    }

    private boolean isFirstPublication(boolean visible) {
        return visible && publishedAt == null;
    }
}
