package com.perfan.api.music;

import com.perfan.api.common.BaseTimeEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "playlist")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Playlist extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String slug;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "text")
    private String description;

    @Column(name = "spotify_url", length = 500)
    private String spotifyUrl;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @OneToMany(mappedBy = "playlist", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    private List<PlaylistItem> items = new ArrayList<>();

    public Playlist(String slug, String title, String description, String spotifyUrl, int sortOrder) {
        this.slug = slug;
        this.title = title;
        this.description = description;
        this.spotifyUrl = spotifyUrl;
        this.sortOrder = sortOrder;
    }

    public void update(String title, String description, String spotifyUrl, int sortOrder) {
        this.title = title;
        this.description = description;
        this.spotifyUrl = spotifyUrl;
        this.sortOrder = sortOrder;
    }

    public void clearItems() {
        items.clear();
    }

    public PlaylistItem addItem(Track track, int position, String comment) {
        PlaylistItem item = new PlaylistItem(this, track, position, comment);
        items.add(item);
        return item;
    }
}
