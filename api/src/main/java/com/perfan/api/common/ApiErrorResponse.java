package com.perfan.api.common;

import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;

public record ApiErrorResponse(String code, String message) {

    public static final String VALIDATION_FAILED = "VALIDATION_FAILED";

    public static ApiErrorResponse of(HttpStatusCode status, String message) {
        HttpStatus resolved = HttpStatus.resolve(status.value());
        String code = resolved != null ? resolved.name() : String.valueOf(status.value());
        return new ApiErrorResponse(code, message);
    }

    public static ResponseEntity<ApiErrorResponse> entity(HttpStatusCode status, String message) {
        return ResponseEntity.status(status).body(of(status, message));
    }
}
