package com.perfan.api.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.perfan.api.PostgresIntegrationTest;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@TestPropertySource(properties = "OAUTH_REDIRECT_URI=https://perfan.example/api/auth/login/oauth2/code/google")
class OAuthRedirectUriOverrideTest extends PostgresIntegrationTest {

    @Autowired
    WebApplicationContext context;

    @Test
    void OAUTH_REDIRECT_URI를_주면_구글에_그_주소를_콜백으로_보낸다() throws Exception {
        MockMvc mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();

        var result = mvc.perform(get("/api/auth/oauth2/authorization/google"))
                .andExpect(status().is3xxRedirection())
                .andReturn();

        String location = URLDecoder.decode(result.getResponse().getHeader(HttpHeaders.LOCATION), StandardCharsets.UTF_8);
        assertThat(location).contains("redirect_uri=https://perfan.example/api/auth/login/oauth2/code/google");
    }
}
