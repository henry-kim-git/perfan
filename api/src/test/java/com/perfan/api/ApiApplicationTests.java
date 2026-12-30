package com.perfan.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.health.actuate.endpoint.HealthEndpointGroups;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

class ApiApplicationTests extends PostgresIntegrationTest {

    @Autowired
    WebApplicationContext context;

    @Autowired
    HealthEndpointGroups healthGroups;

    @Test
    void contextLoads() {
    }

    @Test
    void readiness는_로그인_없이_열려_있고_DB를_확인하지_않는다() throws Exception {
        MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build()
                .perform(get("/actuator/health/readiness"))
                .andExpect(status().isOk());

        assertThat(healthGroups.get("readiness").isMember("db")).isFalse();
    }
}
