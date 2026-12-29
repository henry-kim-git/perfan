package com.perfan.api.common;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.SQLException;
import org.hibernate.exception.ConstraintViolationException;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    private HttpStatus statusOfViolating(String constraint) {
        var violation = new ConstraintViolationException("violation", new SQLException(), constraint);
        var response = handler.handleIntegrityViolation(new DataIntegrityViolationException("violation", violation));
        return HttpStatus.valueOf(response.getStatusCode().value());
    }

    @Test
    void 평론_중복_제약만_409다() {
        assertThat(statusOfViolating("uq_review_album")).isEqualTo(HttpStatus.CONFLICT);
        assertThat(statusOfViolating("uq_review_track")).isEqualTo(HttpStatus.CONFLICT);
        assertThat(statusOfViolating("ck_review_rating_range")).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
        assertThat(statusOfViolating("uq_artist_itunes_id")).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
