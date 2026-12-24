package com.perfan.api.docs;

import static org.assertj.core.api.Assertions.assertThat;

import com.perfan.api.PostgresIntegrationTest;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

class ErdDocsTest extends PostgresIntegrationTest {

    private static final Path ERD_DOC = Path.of("..", "docs", "erd.md");
    private static final Pattern ENTITY_BLOCK = Pattern.compile("^\\s*([A-Z_]+) \\{\\s*$(.*?)^\\s*\\}", Pattern.MULTILINE | Pattern.DOTALL);
    private static final Pattern ATTRIBUTE = Pattern.compile("^\\s*(\\w+) (\\w+)", Pattern.MULTILINE);
    private static final Map<String, String> DOCUMENTED_TYPE_NAMES = Map.of(
            "int8", "bigint",
            "int4", "int",
            "int2", "smallint",
            "bool", "boolean",
            "_text", "text_array");

    @Autowired
    JdbcTemplate jdbc;

    @Test
    void erd_문서의_테이블과_컬럼과_타입이_DB와_같다() throws IOException {
        List<String> documented = documentedColumns();

        assertThat(documented).isNotEmpty();
        assertThat(documented).containsExactlyInAnyOrderElementsOf(migratedColumns());
    }

    private List<String> documentedColumns() throws IOException {
        return ENTITY_BLOCK.matcher(Files.readString(ERD_DOC))
                .results()
                .flatMap(entity -> ATTRIBUTE.matcher(entity.group(2))
                        .results()
                        .map(attribute -> column(
                                entity.group(1).toLowerCase(Locale.ROOT), attribute.group(2), attribute.group(1))))
                .toList();
    }

    private List<String> migratedColumns() {
        return jdbc.query(
                """
                select table_name, column_name, udt_name from information_schema.columns
                where table_schema = 'public' and table_name <> 'flyway_schema_history'
                """,
                (row, index) -> column(
                        row.getString("table_name"),
                        row.getString("column_name"),
                        DOCUMENTED_TYPE_NAMES.getOrDefault(row.getString("udt_name"), row.getString("udt_name"))));
    }

    private static String column(String table, String name, String type) {
        return table + "." + name + " " + type;
    }
}
