package com.perfan.api.music;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public record Credit(
        @Column(nullable = false, length = 50) String role,
        @Column(nullable = false, length = 200) String name) {
}
