package com.perfan.api.music.musicbrainz;

import com.perfan.api.music.MusicWriteRequests.CreditRequest;
import java.util.List;

public record MusicBrainzDetails(List<String> genres, List<CreditRequest> credits) {
}
