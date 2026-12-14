package com.perfan.api.post;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
@EnableConfigurationProperties(WebProperties.class)
public class WebCacheRevalidator {

    static final String SECRET_HEADER = "X-Revalidate-Secret";
    private static final String REVALIDATE_PATH = "/internal/revalidate";
    private static final Logger log = LoggerFactory.getLogger(WebCacheRevalidator.class);

    private final RestClient client;
    private final String secret;

    @Autowired
    public WebCacheRevalidator(WebProperties properties) {
        this(createClient(properties), properties.revalidateSecret());
    }

    WebCacheRevalidator(RestClient client, String secret) {
        this.client = client;
        this.secret = secret;
    }

    public void revalidatePosts() {
        try {
            client.post().uri(REVALIDATE_PATH).header(SECRET_HEADER, secret).retrieve().toBodilessEntity();
        } catch (RestClientException e) {
            log.warn("web 글 캐시 재검증 실패, 시간 기반 재검증으로 반영됨: {}", e.getMessage());
        }
    }

    private static RestClient createClient(WebProperties properties) {
        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(properties.revalidateTimeout());
        requestFactory.setReadTimeout(properties.revalidateTimeout());
        return RestClient.builder().baseUrl(properties.origin()).requestFactory(requestFactory).build();
    }
}
