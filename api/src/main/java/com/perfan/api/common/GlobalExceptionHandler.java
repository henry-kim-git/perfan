package com.perfan.api.common;

import java.util.Set;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.validation.method.ParameterValidationResult;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Set<String> ONE_REVIEW_PER_WORK = Set.of("uq_review_album", "uq_review_track");

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidBody(MethodArgumentNotValidException exception) {
        String message = exception.getBindingResult().getFieldErrors().stream()
                .map(GlobalExceptionHandler::describe)
                .collect(Collectors.joining(", "));
        return ResponseEntity.badRequest().body(new ApiErrorResponse(ApiErrorResponse.VALIDATION_FAILED, message));
    }

    @ExceptionHandler(HandlerMethodValidationException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidParameter(HandlerMethodValidationException exception) {
        String message = exception.getParameterValidationResults().stream()
                .map(GlobalExceptionHandler::describe)
                .collect(Collectors.joining(", "));
        return ResponseEntity.badRequest().body(new ApiErrorResponse(ApiErrorResponse.VALIDATION_FAILED, message));
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiErrorResponse> handleTypeMismatch(MethodArgumentTypeMismatchException exception) {
        String message = exception.getName() + ": 형식이 올바르지 않습니다";
        return ResponseEntity.badRequest().body(new ApiErrorResponse(ApiErrorResponse.VALIDATION_FAILED, message));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrorResponse> handleUnreadableBody() {
        return ResponseEntity.badRequest()
                .body(new ApiErrorResponse(ApiErrorResponse.VALIDATION_FAILED, "요청 본문을 읽을 수 없습니다"));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleIntegrityViolation(DataIntegrityViolationException exception) {
        if (UniqueViolations.isViolationOfAny(exception, ONE_REVIEW_PER_WORK)) {
            return ApiErrorResponse.entity(HttpStatus.CONFLICT, "이미 평론이 있습니다");
        }
        return handleOther(exception);
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<ApiErrorResponse> handleOptimisticFailure(OptimisticLockingFailureException exception) {
        return ApiErrorResponse.entity(HttpStatus.CONFLICT, "평론이 이미 수정됐습니다");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleOther(Exception exception) {
        if (exception instanceof ErrorResponse springWebError) {
            return ApiErrorResponse.entity(springWebError.getStatusCode(), springWebError.getBody().getDetail());
        }
        log.error("처리되지 않은 예외", exception);
        return ApiErrorResponse.entity(HttpStatus.INTERNAL_SERVER_ERROR, "서버 오류가 발생했습니다");
    }

    private static String describe(FieldError error) {
        return error.getField() + ": " + error.getDefaultMessage();
    }

    private static String describe(ParameterValidationResult result) {
        String reasons = result.getResolvableErrors().stream()
                .map(error -> error.getDefaultMessage())
                .collect(Collectors.joining(", "));
        return result.getMethodParameter().getParameterName() + ": " + reasons;
    }
}
