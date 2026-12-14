package com.perfan.api.music;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

@Getter
@Entity
@Table(name = "artist")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Artist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "itunes_id", length = 64)
    private String itunesId;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public Artist(String name, String itunesId, String imageUrl) {
        this.name = name;
        this.itunesId = itunesId;
        this.imageUrl = imageUrl;
    }

    public boolean isIdentifiedBy(String itunesId) {
        return itunesId != null && itunesId.equals(this.itunesId);
    }

    public void identifyBy(String itunesId) {
        if (itunesId != null) {
            this.itunesId = itunesId;
        }
    }

    public void rename(String name) {
        this.name = name;
    }
}
