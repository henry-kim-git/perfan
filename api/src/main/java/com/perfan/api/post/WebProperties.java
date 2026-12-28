package com.perfan.api.post;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.web")
public record WebProperties(String origin, String revalidateSecret,
    Duration revalidateTimeout) {

  private static final int MIN_SECRET_LENGTH = 32;

  public WebProperties {
    if (revalidateSecret == null || revalidateSecret.isBlank() || revalidateSecret.length() < MIN_SECRET_LENGTH) {
      throw new IllegalStateException(
          "app.web.revalidateSecret(REVALIDATE_SECRET)은 " + MIN_SECRET_LENGTH + "자 이상이어야 합니다");
    }
  }
}
