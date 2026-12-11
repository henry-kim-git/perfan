package com.perfan.api.post;

import static org.assertj.core.api.Assertions.assertThat;

import com.perfan.api.PostgresIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class PostVisibilityRepositoryTest extends PostgresIntegrationTest {

    @Autowired
    PostVisibilityRepository repository;

    @Test
    void 공개한_글만_조회되고_publishedAt은_최초_공개_시각을_유지한다() {
        PostVisibility shown = new PostVisibility("shown-post");
        shown.changeVisible(true);
        var firstPublishedAt = shown.getPublishedAt();
        shown.changeVisible(false);
        shown.changeVisible(true);
        repository.save(shown);
        repository.save(new PostVisibility("hidden-post"));

        var visible = repository.findByVisibleTrueOrderByPublishedAtDesc();

        assertThat(visible).extracting(PostVisibility::getSlug).contains("shown-post").doesNotContain("hidden-post");
        assertThat(repository.findById("shown-post").orElseThrow().getPublishedAt())
                .isEqualTo(firstPublishedAt.truncatedTo(java.time.temporal.ChronoUnit.MICROS));
    }
}
