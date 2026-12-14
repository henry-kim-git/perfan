package com.perfan.api.post;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withNoContent;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class WebCacheRevalidatorTest {

    MockRestServiceServer server;
    WebCacheRevalidator revalidator;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://web.test");
        server = MockRestServiceServer.bindTo(builder).build();
        revalidator = new WebCacheRevalidator(builder.build(), "test-secret");
    }

    @Test
    void 시크릿_헤더를_붙여_web_재검증_엔드포인트를_호출한다() {
        server.expect(requestTo("http://web.test/internal/revalidate"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header(WebCacheRevalidator.SECRET_HEADER, "test-secret"))
                .andRespond(withNoContent());

        revalidator.revalidatePosts();

        server.verify();
    }

    @Test
    void web이_실패해도_예외를_던지지_않는다() {
        server.expect(requestTo("http://web.test/internal/revalidate")).andRespond(withServerError());

        assertThatCode(revalidator::revalidatePosts).doesNotThrowAnyException();
        server.verify();
    }
}
