package com.perfan.api.post;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;

class WebPropertiesTest {

  @Configuration(proxyBeanMethods = false)
  @EnableConfigurationProperties(WebProperties.class)
  static class Config {
  }

  final ApplicationContextRunner runner = new ApplicationContextRunner()
      .withInitializer(new ConfigDataApplicationContextInitializer())
      .withUserConfiguration(Config.class);

  @Test
  void 값이_없으면_기동에_실패한다() {
    runner.run(context -> assertThat(context).getFailure().hasStackTraceContaining("revalidateSecret"));
  }

  @Test
  void 빈_값이면_기동에_실패한다() {
    runner.withPropertyValues("REVALIDATE_SECRET=")
        .run(context -> assertThat(context).getFailure().hasStackTraceContaining("revalidateSecret"));
  }

  @Test
  void 값이_짧으면_기동에_실패한다() {
    runner.withPropertyValues("REVALIDATE_SECRET=" + "a".repeat(31))
        .run(context -> assertThat(context).getFailure().hasStackTraceContaining("revalidateSecret"));
  }

  @Test
  void 값이_충분하면_기동한다() {
    String secret = "a".repeat(32);

    runner.withPropertyValues("REVALIDATE_SECRET=" + secret)
        .run(context -> assertThat(context.getBean(WebProperties.class).revalidateSecret()).isEqualTo(secret));
  }

  @Test
  void local_프로필은_값이_없어도_기동한다() {
    runner.withPropertyValues("spring.profiles.active=local")
        .run(context -> assertThat(context).hasNotFailed());
  }
}