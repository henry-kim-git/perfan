package com.perfan.api.music.musicbrainz;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.musicbrainz")
public record MusicBrainzProperties(Duration timeout, Duration interval, String userAgent) {
}
