package com.perfan.api.post;

import java.time.Instant;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostVisibilityService service;

    public PostController(PostVisibilityService service) {
        this.service = service;
    }

    @GetMapping("/visible")
    public List<VisiblePostResponse> visible() {
        return service.findVisible().stream().map(VisiblePostResponse::from).toList();
    }

    public record VisiblePostResponse(String slug, Instant publishedAt) {

        static VisiblePostResponse from(PostVisibility post) {
            return new VisiblePostResponse(post.getSlug(), post.getPublishedAt());
        }
    }
}
