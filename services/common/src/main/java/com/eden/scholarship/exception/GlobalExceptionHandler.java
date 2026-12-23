package com.eden.scholarship.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleResourceNotFound(ResourceNotFoundException ex) {
        Map<String, Object> body = createErrorBody(ex.getMessage(), "RESOURCE_NOT_FOUND");
        return new ResponseEntity<>(body, HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<Map<String, Object>> handleDuplicateResource(DuplicateResourceException ex) {
        Map<String, Object> body = createErrorBody(ex.getMessage(), ex.getCode() != null ? ex.getCode() : "DUPLICATE_RESOURCE");
        return new ResponseEntity<>(body, HttpStatus.CONFLICT);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDataIntegrityViolation(DataIntegrityViolationException ex) {
        String msg = ex.getMessage() != null ? ex.getMessage().toLowerCase() : "";
        String code = "DUPLICATE_RESOURCE";
        String userMsg = "A record with these unique details already exists.";

        if (msg.contains("aadhaar")) {
            code = "DUPLICATE_AADHAAR";
            userMsg = "A student account already exists with this Aadhaar number.";
        } else if (msg.contains("phone") || msg.contains("mobile")) {
            code = "DUPLICATE_MOBILE";
            userMsg = "This mobile number is already registered.";
        } else if (msg.contains("email")) {
            code = "DUPLICATE_EMAIL";
            userMsg = "This email address is already registered.";
        } else if (msg.contains("registration_number")) {
            code = "DUPLICATE_REGISTRATION_NUMBER";
            userMsg = "This organisation registration number is already registered.";
        }

        Map<String, Object> body = createErrorBody(userMsg, code);
        return new ResponseEntity<>(body, HttpStatus.CONFLICT);
    }

    @ExceptionHandler(org.springframework.http.converter.HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleHttpMessageNotReadable(org.springframework.http.converter.HttpMessageNotReadableException ex) {
        Map<String, Object> body = createErrorBody("Invalid JSON body or date format. Application start date and deadline must be valid dates.", "BAD_REQUEST");
        return new ResponseEntity<>(body, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(IllegalArgumentException ex) {
        Map<String, Object> body = createErrorBody(ex.getMessage(), "BAD_REQUEST");
        return new ResponseEntity<>(body, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalState(IllegalStateException ex) {
        String code = "INVALID_STATE";
        String msg = ex.getMessage() != null ? ex.getMessage() : "Invalid operation state.";

        if (msg.contains("VERIFICATION_REJECTED")) {
            code = "VERIFICATION_REJECTED";
            msg = msg.replace("VERIFICATION_REJECTED: ", "");
        } else if (msg.contains("VERIFICATION_PENDING")) {
            code = "VERIFICATION_PENDING";
            msg = msg.replace("VERIFICATION_PENDING: ", "");
        }

        Map<String, Object> body = createErrorBody(msg, code);
        return new ResponseEntity<>(body, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleAccessDenied(AccessDeniedException ex) {
        Map<String, Object> body = createErrorBody("Access Denied: " + ex.getMessage(), "ACCESS_DENIED");
        return new ResponseEntity<>(body, HttpStatus.FORBIDDEN);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex) {
        Map<String, Object> body = createErrorBody("File size exceeds maximum allowed limit of 10 MB.", "FILE_SIZE_EXCEEDED");
        return new ResponseEntity<>(body, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();

        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });

        String firstMessage = "Validation failed";
        if (!errors.isEmpty()) {
            firstMessage = errors.values().iterator().next();
        }

        Map<String, Object> body = createErrorBody(firstMessage, "VALIDATION_FAILED");
        body.put("errors", errors);
        return new ResponseEntity<>(body, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGlobalException(Exception ex) {
        String msg = ex.getMessage() != null && !ex.getMessage().isBlank() ? ex.getMessage() : "An unexpected error occurred.";
        Map<String, Object> body = createErrorBody(msg, "INTERNAL_SERVER_ERROR");
        return new ResponseEntity<>(body, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    private Map<String, Object> createErrorBody(String message, String code) {
        Map<String, Object> body = new HashMap<>();
        body.put("success", false);
        body.put("message", message);
        body.put("code", code);
        body.put("timestamp", LocalDateTime.now().toString());
        return body;
    }
}
