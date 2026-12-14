package com.perfan.api.post;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.web")
public record WebProperties(String origin, String revalidateSecret, Duration revalidateTimeout) {
}
