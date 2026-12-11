package com.perfan.api.post;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PostVisibilityRepository extends JpaRepository<PostVisibility, String> {

    List<PostVisibility> findByVisibleTrueOrderByPublishedAtDesc();
}
