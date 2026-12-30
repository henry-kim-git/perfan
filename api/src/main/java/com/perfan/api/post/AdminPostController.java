package com.perfan.api.post;

import com.perfan.api.common.UniqueViolations;
import com.perfan.api.web.WebCacheRevalidator;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/posts")
public class AdminPostController {

    private static final String KEBAB_CASE_SLUG = "^[a-z0-9]+(-[a-z0-9]+)*$";
    private static final int SLUG_MAX_LENGTH = 200;
    private static final Set<String> ONE_ROW_PER_SLUG = Set.of("post_visibility_pkey");

    private final PostVisibilityService service;
    private final WebCacheRevalidator revalidator;

    public AdminPostController(PostVisibilityService service, WebCacheRevalidator revalidator) {
        this.service = service;
        this.revalidator = revalidator;
    }

    @GetMapping
    public List<AdminPostResponse> list() {
        return service.findAll().stream().map(AdminPostResponse::from).toList();
    }

    @PatchMapping("/{slug}/visibility")
    public AdminPostResponse changeVisibility(
            @PathVariable @Pattern(regexp = KEBAB_CASE_SLUG) @Size(max = SLUG_MAX_LENGTH) String slug,
            @RequestBody @Valid VisibilityChangeRequest request) {
        PostVisibility changed = UniqueViolations.retryingOn(
                ONE_ROW_PER_SLUG, () -> service.changeVisible(slug, request.visible()));
        revalidator.revalidatePosts();
        return AdminPostResponse.from(changed);
    }

    @PatchMapping("/{slug}/published-date")
    public AdminPostResponse changePublishedDate(
            @PathVariable @Pattern(regexp = KEBAB_CASE_SLUG) @Size(max = SLUG_MAX_LENGTH) String slug,
            @RequestBody @Valid PublishedDateChangeRequest request) {
        PostVisibility changed = UniqueViolations.retryingOn(
                ONE_ROW_PER_SLUG, () -> service.changePublishedDate(slug, request.publishedDate()));
        revalidator.revalidatePosts();
        return AdminPostResponse.from(changed);
    }

    public record VisibilityChangeRequest(@NotNull Boolean visible) {
    }

    public record PublishedDateChangeRequest(@NotNull LocalDate publishedDate) {
    }

    public record AdminPostResponse(String slug, boolean visible, Instant publishedAt, Instant updatedAt) {

        static AdminPostResponse from(PostVisibility post) {
            return new AdminPostResponse(post.getSlug(), post.isVisible(), post.getPublishedAt(), post.getUpdatedAt());
        }
    }
}
