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
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class ReviewQueryRepository {

    private static final String SELECT_REVIEW = """
            SELECT r.id, r.rating, r.body, r.tags, r.listened_on,
                   CASE WHEN r.album_id IS NOT NULL THEN 'album' ELSE 'track' END AS type,
                   COALESCE(a.title, t.title) AS title,
                   ar.name AS artist_name,
                   COALESCE(a.cover_url, ta.cover_url) AS cover_url,
                   COALESCE(a.spotify_id, t.spotify_id) AS spotify_id,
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

    private static final String NEWEST_LISTENED_FIRST = " ORDER BY r.listened_on DESC, r.id DESC";

    private final JdbcClient jdbc;

    public ReviewQueryRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public PageResponse<ReviewResponse> search(ReviewType type, String tag, int page, int size) {
        List<String> conditions = new ArrayList<>();
        Map<String, Object> params = new HashMap<>();
        if (type != null) {
            conditions.add(type.sqlCondition());
        }
        if (tag != null) {
            conditions.add(":tag = ANY(r.tags)");
            params.put("tag", tag);
        }
        String where = conditions.isEmpty() ? "" : " WHERE " + String.join(" AND ", conditions);

        long total = jdbc.sql("SELECT COUNT(*) " + FROM_REVIEW + where)
                .params(params)
                .query(Long.class)
                .single();
        List<ReviewResponse> items = jdbc.sql(SELECT_REVIEW + FROM_REVIEW + where + NEWEST_LISTENED_FIRST + " LIMIT :limit OFFSET :offset")
                .params(params)
                .param("limit", size)
                .param("offset", (long) page * size)
                .query(ReviewQueryRepository::toResponse)
                .list();
        return PageResponse.of(items, page, size, total);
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
                rs.getString("spotify_id"),
                rs.getString("album_title"),
                rs.getObject("release_date", LocalDate.class));
        return new ReviewResponse(
                rs.getLong("id"),
                rs.getString("type"),
                rating,
                Review.starsOf(rating),
                rs.getString("body"),
                toList(rs.getArray("tags")),
                rs.getObject("listened_on", LocalDate.class),
                target);
    }

    private static List<String> toList(Array array) throws SQLException {
        return List.of((String[]) array.getArray());
    }
}
