package com.perfan.api.post;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.StandardEnvironment;

@ExtendWith(OutputCaptureExtension.class)
class WebPropertiesTest {

  @Configuration(proxyBeanMethods = false)
  @EnableConfigurationProperties(WebProperties.class)
  static class Config {
  }

  final ApplicationContextRunner runner = new ApplicationContextRunner()
      .withInitializer(context -> context.getEnvironment().getPropertySources()
          .remove(StandardEnvironment.SYSTEM_ENVIRONMENT_PROPERTY_SOURCE_NAME))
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
  void 짧은_값은_기동_실패_로그에_남지_않는다(CapturedOutput output) {
    String secret = "short-secret-value";
    var application = new SpringApplicationBuilder(Config.class).web(WebApplicationType.NONE);

    assertThatThrownBy(() -> application.run("--app.web.revalidate-secret=" + secret)).isInstanceOf(Exception.class);

    assertThat(output).contains("REVALIDATE_SECRET").doesNotContain(secret);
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