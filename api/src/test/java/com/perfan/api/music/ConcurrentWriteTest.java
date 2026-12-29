package com.perfan.api.music;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import jakarta.servlet.http.Cookie;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.function.IntFunction;
import java.util.stream.IntStream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.RepeatedTest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import com.perfan.api.PostgresIntegrationTest;
import com.perfan.api.auth.AuthCookies;
import com.perfan.api.auth.JwtTokenProvider;

@TestPropertySource(properties = "app.auth.admin-email=admin@example.com")
class ConcurrentWriteTest extends PostgresIntegrationTest {

  @Autowired
  WebApplicationContext context;
  @Autowired
  JwtTokenProvider tokenProvider;
  @Autowired
  JdbcTemplate jdbc;

  MockMvc mvc;

  @BeforeEach
  void setUp() {
    mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    jdbc.execute("TRUNCATE review, track, album, artist, post_visibility CASCADE");
  }

  List<Integer> fireTogether(IntFunction<MockHttpServletRequestBuilder> request) throws Exception {
    CountDownLatch start = new CountDownLatch(1);
    try (ExecutorService pool = Executors.newFixedThreadPool(10)) {
      List<Future<Integer>> results = IntStream.range(0, 10)
          .mapToObj(i -> pool.submit(() -> {
            start.await();
            return mvc.perform(request.apply(i)
                .cookie(new Cookie(AuthCookies.NAME,
                    tokenProvider.issue("admin@example.com")))
                .contentType(MediaType.APPLICATION_JSON))
                .andReturn().getResponse().getStatus();
          }))
          .toList();
      start.countDown();
      List<Integer> statuses = new ArrayList<>();
      for (Future<Integer> result : results) {
        statuses.add(result.get());
      }
      return statuses;
    }
  }

  int count(String table) {
    return jdbc.queryForObject("SELECT COUNT(*) FROM " + table, Integer.class);
  }

  String review(String artist, String album) {
    return """
        {"artist": %s, "album": %s, "rating": 9, "body": "", "genres": [], "credits": [], "tags": []}
        """.formatted(artist, album);
  }

  List<Integer> createTogether(IntFunction<String> body) throws Exception {
    return fireTogether(i -> post("/api/admin/music/reviews").content(body.apply(i)));
  }

  @RepeatedTest(3)
  void 같은_itunesId_아티스트를_동시에_생성() throws Exception {
    List<Integer> statuses = createTogether(i -> review(
        "{\"name\": \"Radiohead\", \"itunesId\": \"100\"}",
        "{\"title\": \"Album %d\", \"itunesId\": \"%d\"}".formatted(i, 200 + i)));

    assertThat(statuses).containsOnly(201);
    assertThat(count("artist")).isEqualTo(1);
  }

  @RepeatedTest(3)
  void itunesId_없는_같은_이름을_동시에_생성() throws Exception {
    List<Integer> statuses = createTogether(i -> review(
        "{\"name\": \"Indie\"}", "{\"title\": \"Album %d\"}".formatted(i)));

    assertThat(statuses).containsOnly(201);
    assertThat(count("artist")).isEqualTo(1);
  }

  @RepeatedTest(3)
  void 같은_앨범에_평론을_동시에_작성() throws Exception {
    List<Integer> statuses = createTogether(i -> review(
        "{\"name\": \"Radiohead\", \"itunesId\": \"100\"}",
        "{\"title\": \"OK Computer\", \"itunesId\": \"200\"}"));

    assertThat(statuses).containsOnlyOnce(201).containsOnly(201, 409);
    assertThat(count("review")).isEqualTo(1);
  }

  @RepeatedTest(3)
  void 직접_입력한_같은_앨범을_동시에_작성() throws Exception {
    List<Integer> statuses = createTogether(i -> review("{\"name\": \"Indie\"}", "{\"title\": \"Demo\"}"));

    assertThat(statuses).containsOnlyOnce(201).containsOnly(201, 409);
    assertThat(count("album")).isEqualTo(1);
    assertThat(count("review")).isEqualTo(1);
  }

  @RepeatedTest(3)
  void 같은_글의_노출_상태를_동시에_처음_저장() throws Exception {
    List<Integer> statuses = fireTogether(
        i -> patch("/api/admin/posts/race/visibility").content("{\"visible\": true}"));

    assertThat(statuses).containsOnly(200);
    assertThat(count("post_visibility")).isEqualTo(1);
  }
}
