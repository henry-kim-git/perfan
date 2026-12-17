package com.perfan.api.music;

import com.perfan.api.common.PageResponse;
import java.sql.Array;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.IntStream;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class ReviewQueryRepository {

    private static final String SELECT_REVIEW = """
            SELECT r.id, r.rating, r.body, r.tags, r.genres, r.listened_on,
                   ARRAY(SELECT c.role FROM review_credit c WHERE c.review_id = r.id ORDER BY c.position) AS credit_roles,
                   ARRAY(SELECT c.name FROM review_credit c WHERE c.review_id = r.id ORDER BY c.position) AS credit_names,
                   CASE WHEN r.album_id IS NOT NULL THEN 'album' ELSE 'track' END AS type,
                   COALESCE(a.title, t.title) AS title,
                   ar.name AS artist_name,
                   COALESCE(a.cover_url, ta.cover_url) AS cover_url,
                   COALESCE(a.itunes_id, t.itunes_id) AS itunes_id,
                   COALESCE(a.title, ta.title) AS album_title,
                   COALESCE(a.release_date, ta.release_date) AS release_date
            """;

    private static final String FROM_REVIEW = """
            FROM review r
            LEFT JOIN album a ON a.id = r.album_id
            LEFT JOIN track t ON t.id = r.track_id
            LEFT JOIN album ta ON ta.id = t.album_id
            JOIN artist ar ON ar.id = COALESCE(a.artist_id, t.artist_id)
            """;

    private static final String WITH_BASE_REVIEW = """
            WITH base AS (
                SELECT COALESCE(a.artist_id, t.artist_id) AS artist_id, r.tags
                FROM review r
                LEFT JOIN album a ON a.id = r.album_id
                LEFT JOIN track t ON t.id = r.track_id
                WHERE r.id = :id
            )
            """;

    private static final String RELATED_ORDER = """
             CROSS JOIN base
            WHERE r.id <> :id
            ORDER BY (ar.id = base.artist_id) DESC,
                     (SELECT COUNT(*) FROM unnest(r.tags) AS tag WHERE tag = ANY(base.tags)) DESC,
                     r.rating DESC,
                     r.listened_on DESC,
                     r.id DESC
            LIMIT :limit
            """;

    private static final String RELEASE_YEAR =
            "CAST(EXTRACT(YEAR FROM COALESCE(a.release_date, ta.release_date)) AS INTEGER)";

    private final JdbcClient jdbc;

    private static final String SELECT_VIBES = """
            SELECT vibe AS name, COUNT(*) AS uses
            FROM review, unnest(review.tags) AS vibe
            GROUP BY vibe
            ORDER BY uses DESC, name
            """;

    public ReviewQueryRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public PageResponse<ReviewResponse> search(ReviewCriteria criteria, ReviewSort sort, int page, int size) {
        List<String> conditions = new ArrayList<>();
        Map<String, Object> params = new HashMap<>();
        if (criteria.type() != null) {
            conditions.add(criteria.type().sqlCondition());
        }
        if (criteria.tag() != null) {
            conditions.add(":tag = ANY(r.tags)");
            params.put("tag", criteria.tag());
        }
        if (criteria.keyword() != null) {
            conditions.add("(COALESCE(a.title, t.title) ILIKE :keyword OR ar.name ILIKE :keyword"
                    + " OR COALESCE(a.title, ta.title) ILIKE :keyword)");
            params.put("keyword", criteria.containsPattern());
        }
        if (criteria.releaseYear() != null) {
            conditions.add(RELEASE_YEAR + " = :year");
            params.put("year", criteria.releaseYear());
        }
        String where = conditions.isEmpty() ? "" : " WHERE " + String.join(" AND ", conditions);

        long total = jdbc.sql("SELECT COUNT(*) " + FROM_REVIEW + where)
                .params(params)
                .query(Long.class)
                .single();
        List<ReviewResponse> items = jdbc.sql(SELECT_REVIEW + FROM_REVIEW + where + sort.orderByClause() + " LIMIT :limit OFFSET :offset")
                .params(params)
                .param("limit", size)
                .param("offset", (long) page * size)
                .query(ReviewQueryRepository::toResponse)
                .list();
        return PageResponse.of(items, page, size, total);
    }

    public List<ReviewResponse> related(long id, int limit) {
        return jdbc.sql(WITH_BASE_REVIEW + SELECT_REVIEW + FROM_REVIEW + RELATED_ORDER)
                .param("id", id)
                .param("limit", limit)
                .query(ReviewQueryRepository::toResponse)
                .list();
    }

    public List<VibeResponse> vibes() {
        return jdbc.sql(SELECT_VIBES)
                .query((rs, rowNum) -> new VibeResponse(rs.getString("name"), rs.getLong("uses")))
                .list();
    }

    public List<Integer> releaseYears() {
        return jdbc.sql("SELECT DISTINCT " + RELEASE_YEAR + " AS release_year " + FROM_REVIEW
                        + " WHERE COALESCE(a.release_date, ta.release_date) IS NOT NULL ORDER BY release_year DESC")
                .query(Integer.class)
                .list();
    }

    public Optional<ReviewResponse> findById(long id) {
        return jdbc.sql(SELECT_REVIEW + FROM_REVIEW + " WHERE r.id = :id")
                .param("id", id)
                .query(ReviewQueryRepository::toResponse)
                .optional();
    }

    private static ReviewResponse toResponse(ResultSet rs, int rowNum) throws SQLException {
        int rating = rs.getInt("rating");
        ReviewResponse.Target target = new ReviewResponse.Target(
                rs.getString("title"),
                rs.getString("artist_name"),
                rs.getString("cover_url"),
                rs.getString("itunes_id"),
                rs.getString("album_title"),
                rs.getObject("release_date", LocalDate.class));
        return new ReviewResponse(
                rs.getLong("id"),
                rs.getString("type"),
                rating,
                rs.getString("body"),
                toList(rs.getArray("tags")),
                toList(rs.getArray("genres")),
                toCredits(rs),
                rs.getObject("listened_on", LocalDate.class),
                target);
    }

    private static List<Credit> toCredits(ResultSet rs) throws SQLException {
        List<String> roles = toList(rs.getArray("credit_roles"));
        List<String> names = toList(rs.getArray("credit_names"));
        return IntStream.range(0, roles.size())
                .mapToObj(index -> new Credit(roles.get(index), names.get(index)))
                .toList();
    }

    private static List<String> toList(Array array) throws SQLException {
        return List.of((String[]) array.getArray());
    }
}
