package com.perfan.api.docs;

import static org.assertj.core.api.Assertions.assertThat;

import com.perfan.api.PostgresIntegrationTest;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

class ApiDocsTest extends PostgresIntegrationTest {

    private static final Path API_DOC = Path.of("..", "docs", "api.md");
    private static final Pattern DOCUMENTED_ROUTE =
            Pattern.compile("^\\| `((?:GET|POST|PUT|PATCH|DELETE) [^?`]+)", Pattern.MULTILINE);
    private static final String SPRING_SECURITY_LOGIN_ROUTE = "GET /api/auth/oauth2/authorization/google";

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    RequestMappingHandlerMapping handlerMapping;

    @Test
    void api_문서의_경로가_등록된_경로와_같다() throws IOException {
        Set<String> documented = documentedRoutes();
        Set<String> implemented = implementedRoutes();

        assertThat(documented).isNotEmpty();
        assertThat(documented).containsExactlyInAnyOrderElementsOf(implemented);
    }

    private Set<String> documentedRoutes() throws IOException {
        return DOCUMENTED_ROUTE.matcher(Files.readString(API_DOC))
                .results()
                .map(match -> match.group(1))
                .collect(Collectors.toSet());
    }

    private Set<String> implementedRoutes() {
        Set<String> routes = handlerMapping.getHandlerMethods().keySet().stream()
                .flatMap(info -> info.getMethodsCondition().getMethods().stream()
                        .flatMap(method -> info.getPatternValues().stream().map(path -> method.name() + " " + path)))
                .filter(route -> route.contains(" /api/"))
                .collect(Collectors.toSet());
        routes.add(SPRING_SECURITY_LOGIN_ROUTE);
        return routes;
    }
}
