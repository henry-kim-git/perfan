package com.perfan.api.post;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PostVisibilityService {

    private static final Sort BY_SLUG = Sort.by("slug");

    private final PostVisibilityRepository repository;

    public PostVisibilityService(PostVisibilityRepository repository) {
        this.repository = repository;
    }

    public List<PostVisibility> findVisible() {
        return repository.findByVisibleTrueOrderByPublishedAtDesc();
    }

    public List<PostVisibility> findAll() {
        return repository.findAll(BY_SLUG);
    }

    @Transactional
    public PostVisibility changeVisible(String slug, boolean visible) {
        PostVisibility post = findOrCreate(slug);
        post.changeVisible(visible);
        return post;
    }

    @Transactional
    public PostVisibility changePublishedDate(String slug, LocalDate publishedDate) {
        PostVisibility post = findOrCreate(slug);
        post.changePublishedDate(publishedDate);
        return post;
    }

    private PostVisibility findOrCreate(String slug) {
        return repository.findById(slug)
                .orElseGet(() -> repository.save(new PostVisibility(slug)));
    }
}
