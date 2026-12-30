package com.perfan.api.post;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.perfan.api.PostgresIntegrationTest;
import com.perfan.api.auth.AuthCookies;
import com.perfan.api.auth.JwtTokenProvider;
import com.perfan.api.web.WebCacheRevalidator;
import jakarta.servlet.http.Cookie;
import java.time.Instant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@TestPropertySource(properties = "app.auth.admin-email=admin@example.com")
class PostApiTest extends PostgresIntegrationTest {

    @Autowired
    WebApplicationContext context;

    @Autowired
    JwtTokenProvider tokenProvider;

    @Autowired
    PostVisibilityRepository repository;

    @MockitoBean
    WebCacheRevalidator revalidator;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        repository.deleteAll();
    }

    Cookie adminCookie() {
        return new Cookie(AuthCookies.NAME, tokenProvider.issue("admin@example.com"));
    }

    void savePost(String slug, boolean visible) {
        var post = new PostVisibility(slug);
        post.changeVisible(visible);
        repository.saveAndFlush(post);
    }

    ResultActions changeVisibility(String slug, String body) throws Exception {
        return mvc.perform(patch("/api/admin/posts/{slug}/visibility", slug)
                .cookie(adminCookie())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    @Test
    void 노출_목록은_비로그인도_조회하고_노출된_글만_최신_공개순으로_준다() throws Exception {
        savePost("older-post", true);
        savePost("hidden-post", false);
        savePost("newer-post", true);

        mvc.perform(get("/api/posts/visible"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].slug").value(contains("newer-post", "older-post")))
                .andExpect(jsonPath("$[0].publishedAt").isNotEmpty());
    }

    @Test
    void 관리자_목록은_비로그인이면_401이고_관리자에게는_숨긴_글까지_준다() throws Exception {
        savePost("shown-post", true);
        savePost("hidden-post", false);

        mvc.perform(get("/api/admin/posts"))
                .andExpect(status().isUnauthorized());

        mvc.perform(get("/api/admin/posts").cookie(adminCookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].slug").value(containsInAnyOrder("shown-post", "hidden-post")))
                .andExpect(jsonPath("$[?(@.slug == 'hidden-post')].visible").value(contains(false)));
    }

    @Test
    void 비로그인_노출_변경은_401이다() throws Exception {
        mvc.perform(patch("/api/admin/posts/{slug}/visibility", "any-post")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"visible\":true}"))
                .andExpect(status().isUnauthorized());

        assertThat(repository.findById("any-post")).isEmpty();
        verify(revalidator, never()).revalidatePosts();
    }

    @Test
    void 행이_없는_글을_공개하면_행을_만들고_공개_시각을_기록한다() throws Exception {
        changeVisibility("new-post", "{\"visible\":true}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("new-post"))
                .andExpect(jsonPath("$.visible").value(true))
                .andExpect(jsonPath("$.publishedAt").isNotEmpty())
                .andExpect(jsonPath("$.updatedAt").isNotEmpty());

        var saved = repository.findById("new-post").orElseThrow();
        assertThat(saved.isVisible()).isTrue();
        assertThat(saved.getPublishedAt()).isNotNull();
        verify(revalidator).revalidatePosts();
    }

    @Test
    void 숨겼다가_다시_공개해도_처음_공개_시각을_유지한다() throws Exception {
        changeVisibility("toggled-post", "{\"visible\":true}").andExpect(status().isOk());
        Instant firstPublishedAt = repository.findById("toggled-post").orElseThrow().getPublishedAt();

        changeVisibility("toggled-post", "{\"visible\":false}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visible").value(false));
        changeVisibility("toggled-post", "{\"visible\":true}").andExpect(status().isOk());

        assertThat(repository.findById("toggled-post").orElseThrow().getPublishedAt()).isEqualTo(firstPublishedAt);
    }

    @Test
    void 잘못된_slug나_빈_본문은_400_검증_실패다() throws Exception {
        for (String slug : new String[] {"Upper-Case", "has space", "trailing-", "a".repeat(201)}) {
            changeVisibility(slug, "{\"visible\":true}")
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        }

        changeVisibility("valid-post", "{}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));

        assertThat(repository.count()).isZero();
        verify(revalidator, never()).revalidatePosts();
    }

    ResultActions changePublishedDate(String slug, String body) throws Exception {
        return mvc.perform(patch("/api/admin/posts/{slug}/published-date", slug)
                .cookie(adminCookie())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    @Test
    void 비로그인_게시일_변경은_401이다() throws Exception {
        mvc.perform(patch("/api/admin/posts/{slug}/published-date", "any-post")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"publishedDate\":\"2026-03-01\"}"))
                .andExpect(status().isUnauthorized());

        assertThat(repository.findById("any-post")).isEmpty();
        verify(revalidator, never()).revalidatePosts();
    }

    @Test
    void 게시일을_바꾸면_서울_자정으로_저장하고_재검증한다() throws Exception {
        savePost("dated-post", true);

        changePublishedDate("dated-post", "{\"publishedDate\":\"2026-03-01\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visible").value(true))
                .andExpect(jsonPath("$.publishedAt").value("2026-02-28T15:00:00Z"));

        assertThat(repository.findById("dated-post").orElseThrow().getPublishedAt())
                .isEqualTo(Instant.parse("2026-02-28T15:00:00Z"));
        verify(revalidator).revalidatePosts();
    }

    @Test
    void 행이_없는_글의_게시일을_정해_두면_미노출로_만들고_공개해도_유지한다() throws Exception {
        changePublishedDate("planned-post", "{\"publishedDate\":\"2026-03-01\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visible").value(false));

        changeVisibility("planned-post", "{\"visible\":true}").andExpect(status().isOk());

        assertThat(repository.findById("planned-post").orElseThrow().getPublishedAt())
                .isEqualTo(Instant.parse("2026-02-28T15:00:00Z"));
    }

    @Test
    void 잘못된_게시일이나_slug는_400_검증_실패다() throws Exception {
        for (String body : new String[] {"{}", "{\"publishedDate\":\"2026-13-01\"}", "{\"publishedDate\":\"어제\"}"}) {
            changePublishedDate("valid-post", body)
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        }

        changePublishedDate("Upper-Case", "{\"publishedDate\":\"2026-03-01\"}")
                .andExpect(status().isBadRequest());

        assertThat(repository.count()).isZero();
        verify(revalidator, never()).revalidatePosts();
    }
}
