package com.perfan.api.post;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@ConfigurationProperties("app.web")
@Validated
public record WebProperties(String origin, @NotNull @NotEmpty @NotBlank @Size(min = 32) String revalidateSecret,
    Duration revalidateTimeout) {
}
