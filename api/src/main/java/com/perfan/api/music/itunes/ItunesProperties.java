package com.perfan.api.music.itunes;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.itunes")
public record ItunesProperties(String country, Duration timeout) {
}
