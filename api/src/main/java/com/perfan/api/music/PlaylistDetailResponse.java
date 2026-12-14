package com.perfan.api.music;

import java.util.List;

public record PlaylistDetailResponse(
        String slug,
        String title,
        String description,
        String spotifyUrl,
        int sortOrder,
        int trackCount,
        List<Item> items) {

    static PlaylistDetailResponse from(Playlist playlist) {
        List<Item> items = playlist.getItems().stream().map(Item::from).toList();
        return new PlaylistDetailResponse(
                playlist.getSlug(),
                playlist.getTitle(),
                playlist.getDescription(),
                playlist.getSpotifyUrl(),
                playlist.getSortOrder(),
                items.size(),
                items);
    }

    public record Item(
            long trackId,
            int position,
            String comment,
            String title,
            String artistName,
            String albumTitle,
            String coverUrl,
            String spotifyId) {

        static Item from(PlaylistItem item) {
            Track track = item.getTrack();
            Album album = track.getAlbum();
            return new Item(
                    track.getId(),
                    item.getPosition(),
                    item.getComment(),
                    track.getTitle(),
                    track.getArtist().getName(),
                    album == null ? null : album.getTitle(),
                    album == null ? null : album.getCoverUrl(),
                    track.getSpotifyId());
        }
    }
}
