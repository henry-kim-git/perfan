package com.perfan.api;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.test.context.TestPropertySource;
import org.testcontainers.postgresql.PostgreSQLContainer;

@SpringBootTest
@TestPropertySource(properties = "app.auth.jwt-secret=local-dev-only-jwt-secret-at-least-32-bytes")
@TestPropertySource(properties = "app.web.revalidate-secret=local-dev-revalidate-secret-at-least-32-bytes")
public abstract class PostgresIntegrationTest {

    @ServiceConnection
    static final PostgreSQLContainer postgres = startSharedContainerForAllTestClasses();

    private static PostgreSQLContainer startSharedContainerForAllTestClasses() {
        PostgreSQLContainer container = new PostgreSQLContainer("postgres:17");
        container.start();
        return container;
    }
}
