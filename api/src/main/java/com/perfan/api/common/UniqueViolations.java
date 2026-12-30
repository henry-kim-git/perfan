package com.perfan.api.common;

import java.util.Optional;
import java.util.Set;
import java.util.function.Supplier;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;

public final class UniqueViolations {

    private static final int MAX_ATTEMPTS = 3;

    private UniqueViolations() {
    }

    public static boolean isViolationOfAny(DataIntegrityViolationException exception, Set<String> constraints) {
        return constraintName(exception).filter(name -> constraints.contains(name)).isPresent();
    }

    public static <T> T retryingOn(Set<String> constraints, Supplier<T> transaction) {
        for (int attempt = 1; attempt < MAX_ATTEMPTS; attempt++) {
            try {
                return transaction.get();
            } catch (DataIntegrityViolationException exception) {
                if (!isViolationOfAny(exception, constraints)) {
                    throw exception;
                }
            }
        }
        return transaction.get();
    }

    private static Optional<String> constraintName(Throwable exception) {
        for (Throwable cause = exception; cause != null; cause = cause.getCause()) {
            if (cause instanceof ConstraintViolationException violation) {
                return Optional.ofNullable(violation.getConstraintName());
            }
        }
        return Optional.empty();
    }
}
