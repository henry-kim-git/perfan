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
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

@Getter
@Entity
@Table(name = "track")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Track {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "artist_id", nullable = false)
    private Artist artist;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "album_id")
    private Album album;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(name = "track_no")
    private Integer trackNo;

    @Column(name = "duration_ms")
    private Integer durationMs;

    @Column(name = "itunes_id", length = 64)
    private String itunesId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public Track(Artist artist, Album album, String title, Integer trackNo, Integer durationMs, String itunesId) {
        this.artist = artist;
        this.album = album;
        this.title = title;
        this.trackNo = trackNo;
        this.durationMs = durationMs;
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

    public void update(String title, Integer trackNo, Integer durationMs) {
        this.title = title;
        if (trackNo != null) {
            this.trackNo = trackNo;
        }
        if (durationMs != null) {
            this.durationMs = durationMs;
        }
    }

    public void attachTo(Album album) {
        this.album = album;
    }
}
