package com.perfan.api.music;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

@Getter
@Entity
@Table(name = "album")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Album {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "artist_id", nullable = false)
    private Artist artist;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(name = "release_date")
    private LocalDate releaseDate;

    @Column(name = "cover_url", length = 500)
    private String coverUrl;

    @Column(name = "itunes_id", length = 64)
    private String itunesId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public Album(Artist artist, String title, LocalDate releaseDate, String coverUrl, String itunesId) {
        this.artist = artist;
        this.title = title;
        this.releaseDate = releaseDate;
        this.coverUrl = coverUrl;
        this.itunesId = itunesId;
    }

    public void identifyBy(String itunesId) {
        if (itunesId != null) {
            this.itunesId = itunesId;
        }
    }

    public void creditTo(Artist artist) {
        this.artist = artist;
    }

    public void update(String title, LocalDate releaseDate, String coverUrl) {
        this.title = title;
        if (releaseDate != null) {
            this.releaseDate = releaseDate;
        }
        if (coverUrl != null) {
            this.coverUrl = coverUrl;
        }
    }
}
