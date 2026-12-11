package com.shop.shop.exception;

import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // Our own rule messages: throw new RuntimeException("...") in the services
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntime(RuntimeException ex) {

        // Any other kind of runtime error is unexpected, so we hide its details
        if (ex.getClass() != RuntimeException.class) {
            ex.printStackTrace();   // you still see the full error in the terminal
            return error(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong");
        }

        String message = ex.getMessage();
        HttpStatus status = HttpStatus.BAD_REQUEST;

        if (message.contains("not found")) {
            status = HttpStatus.NOT_FOUND;
        } else if (message.equals("Invalid email or password")) {
            status = HttpStatus.UNAUTHORIZED;
        }
        return error(status, message);
    }

    // The JSON sent was broken or had a wrong value (like "method": "BITCOIN")
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleBadJson(HttpMessageNotReadableException ex) {
        return error(HttpStatus.BAD_REQUEST, "Invalid request data");
    }

    // The database refused it (for example deleting a product that has variants)
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleDatabase(DataIntegrityViolationException ex) {
        return error(HttpStatus.CONFLICT, "This item is linked to other data or already exists");
    }
     @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, String>> handleTooBig(MaxUploadSizeExceededException ex) {
        return error(HttpStatus.valueOf(413), "Image is too large (maximum 5MB)");
    }

    private ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("message", message));

    }
}