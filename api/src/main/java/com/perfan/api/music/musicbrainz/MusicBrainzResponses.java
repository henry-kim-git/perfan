package com.perfan.api.music.musicbrainz;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.perfan.api.music.MusicWriteRequests.CreditRequest;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

final class MusicBrainzResponses {

    private static final int MAX_GENRES = 10;
    private static final int MAX_CREDITS = 30;
    private static final int MAX_GENRE_LENGTH = 50;
    private static final int MAX_ROLE_LENGTH = 50;
    private static final int MAX_NAME_LENGTH = 200;

    private static final Set<String> ATTRIBUTE_ROLES = Set.of("instrument", "vocal");
    private static final Set<String> ROLE_MODIFIERS =
            Set.of("additional", "assistant", "associate", "co", "executive", "guest", "minor", "solo");
    private static final List<String> LEADING_ROLES = List.of("producer", "composer", "lyricist", "writer", "arranger");

    private MusicBrainzResponses() {
    }

    record ReleaseSearch(List<Release> releases) {
    }

    record RecordingSearch(List<Recording> recordings) {
    }

    record Release(
            String id,
            String title,
            String date,
            String country,
            String disambiguation,
            @JsonProperty("track-count") Integer trackCount,
            @JsonProperty("artist-credit") List<ArtistCredit> artistCredit) {

        MusicBrainzCandidate toCandidate() {
            String tracks = trackCount == null ? null : trackCount + "곡";
            return new MusicBrainzCandidate(
                    id, title, artistNames(artistCredit), date, country, joinDetail(tracks, disambiguation));
        }
    }

    record Recording(
            String id,
            String title,
            String disambiguation,
            @JsonProperty("first-release-date") String firstReleaseDate,
            @JsonProperty("artist-credit") List<ArtistCredit> artistCredit,
            List<ReleaseTitle> releases) {

        MusicBrainzCandidate toCandidate() {
            String release = orEmpty(releases).stream().map(item -> item.title()).findFirst().orElse(null);
            return new MusicBrainzCandidate(
                    id, title, artistNames(artistCredit), firstReleaseDate, null, joinDetail(release, disambiguation));
        }
    }

    record ArtistCredit(String name, String joinphrase) {
    }

    record ReleaseTitle(String title) {
    }

    record ReleaseDetail(
            List<Genre> genres,
            @JsonProperty("release-group") ReleaseGroup releaseGroup,
            List<Relation> relations,
            List<Medium> media) {

        MusicBrainzDetails toDetails() {
            Stream<Genre> groupGenres = releaseGroup == null ? Stream.empty() : sorted(releaseGroup.genres());
            Stream<Relation> trackRelations = orEmpty(media).stream()
                    .flatMap(medium -> orEmpty(medium.tracks()).stream())
                    .filter(track -> track.recording() != null)
                    .flatMap(track -> orEmpty(track.recording().relations()).stream());
            return MusicBrainzResponses.toDetails(
                    Stream.concat(sorted(genres), groupGenres),
                    Stream.concat(orEmpty(relations).stream(), trackRelations));
        }
    }

    record RecordingDetail(List<Genre> genres, List<Relation> relations) {

        MusicBrainzDetails toDetails() {
            return MusicBrainzResponses.toDetails(sorted(genres), orEmpty(relations).stream());
        }
    }

    record ReleaseGroup(List<Genre> genres) {
    }

    record Genre(String name, int count) {
    }

    record Medium(List<Track> tracks) {
    }

    record Track(RecordingRelations recording) {
    }

    record RecordingRelations(List<Relation> relations) {
    }

    record Work(List<Relation> relations) {
    }

    record Artist(String name) {
    }

    record Relation(String type, List<String> attributes, Artist artist, Work work) {

        Stream<Relation> withWorkRelations() {
            Stream<Relation> nested = work == null ? Stream.empty() : orEmpty(work.relations()).stream();
            return Stream.concat(Stream.of(this), nested);
        }

        boolean isCredit() {
            return type != null && artist != null && artist.name() != null && !artist.name().isBlank();
        }

        CreditRequest toCredit() {
            return new CreditRequest(truncate(role(), MAX_ROLE_LENGTH), truncate(artist.name(), MAX_NAME_LENGTH));
        }

        private String role() {
            if (!ATTRIBUTE_ROLES.contains(type)) {
                return type;
            }
            String described = orEmpty(attributes).stream()
                    .filter(attribute -> !ROLE_MODIFIERS.contains(attribute))
                    .collect(Collectors.joining(", "));
            return described.isEmpty() ? type : described;
        }
    }

    private static MusicBrainzDetails toDetails(Stream<Genre> genres, Stream<Relation> relations) {
        List<String> names = genres
                .map(genre -> genre.name())
                .filter(Objects::nonNull)
                .map(name -> truncate(name, MAX_GENRE_LENGTH))
                .distinct()
                .limit(MAX_GENRES)
                .toList();
        List<CreditRequest> credits = relations
                .flatMap(relation -> relation.withWorkRelations())
                .filter(relation -> relation.isCredit())
                .map(relation -> relation.toCredit())
                .distinct()
                .sorted(Comparator.comparingInt(credit -> rank(credit.role())))
                .limit(MAX_CREDITS)
                .toList();
        return new MusicBrainzDetails(names, credits);
    }

    private static int rank(String role) {
        int index = LEADING_ROLES.indexOf(role);
        return index < 0 ? LEADING_ROLES.size() : index;
    }

    private static Stream<Genre> sorted(List<Genre> genres) {
        return orEmpty(genres).stream().sorted(Comparator.comparingInt((Genre genre) -> genre.count()).reversed());
    }

    private static String artistNames(List<ArtistCredit> credits) {
        return orEmpty(credits).stream()
                .map(credit -> Objects.toString(credit.name(), "") + Objects.toString(credit.joinphrase(), ""))
                .collect(Collectors.joining());
    }

    private static String joinDetail(String... parts) {
        return Stream.of(parts)
                .filter(part -> part != null && !part.isBlank())
                .collect(Collectors.joining(" · "));
    }

    private static String truncate(String value, int maxLength) {
        return value.length() <= maxLength ? value : value.substring(0, maxLength);
    }

    private static <T> List<T> orEmpty(List<T> items) {
        return items == null ? List.of() : items;
    }
}
