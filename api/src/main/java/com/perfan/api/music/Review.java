package com.perfan.api.music;

import com.perfan.api.common.BaseTimeEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Getter
@Entity
@Table(name = "review")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Review extends BaseTimeEntity {

    private static final double RATING_UNITS_PER_STAR = 2.0;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "album_id")
    private Album album;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "track_id")
    private Track track;

    @Column(nullable = false)
    private short rating;

    @Column(nullable = false, columnDefinition = "text")
    private String body;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(nullable = false, columnDefinition = "text[]")
    private String[] tags;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(nullable = false, columnDefinition = "text[]")
    private String[] genres = new String[0];

    @ElementCollection
    @CollectionTable(name = "review_credit", joinColumns = @JoinColumn(name = "review_id"))
    @OrderColumn(name = "position")
    private List<Credit> credits = new ArrayList<>();

    @Column(name = "listened_on", nullable = false)
    private LocalDate listenedOn;

    private Review(Album album, Track track, int rating, String body, String[] tags, LocalDate listenedOn) {
        this.album = album;
        this.track = track;
        this.rating = (short) rating;
        this.body = body;
        this.tags = tags;
        this.listenedOn = listenedOn;
    }

    public static Review ofAlbum(Album album, int rating, String body, String[] tags, LocalDate listenedOn) {
        return new Review(album, null, rating, body, tags, listenedOn);
    }

    public static Review ofTrack(Track track, int rating, String body, String[] tags, LocalDate listenedOn) {
        return new Review(null, track, rating, body, tags, listenedOn);
    }

    public void describe(String[] genres, List<Credit> credits) {
        this.genres = genres;
        this.credits.clear();
        this.credits.addAll(credits);
    }

    public static double starsOf(int rating) {
        return rating / RATING_UNITS_PER_STAR;
    }

    public double stars() {
        return starsOf(rating);
    }

    public void update(int rating, String body, String[] tags, LocalDate listenedOn) {
        this.rating = (short) rating;
        this.body = body;
        this.tags = tags;
        this.listenedOn = listenedOn;
    }
}
