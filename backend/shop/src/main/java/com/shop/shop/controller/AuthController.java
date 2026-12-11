package com.shop.shop.controller;

import com.shop.shop.model.LoginRequest;
import com.shop.shop.model.ResetRequest;
import com.shop.shop.service.AuthService;
import com.shop.shop.service.PasswordResetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private PasswordResetService passwordResetService;

    // POST /auth/login
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // POST /auth/forgot-password   {"email": "..."}
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody ResetRequest request) {
        passwordResetService.requestOtp(request.getEmail());
        // Always the same answer, whether or not the email exists
        return ResponseEntity.ok(Map.of(
                "message", "If this email is registered, a 6-digit code has been sent"));
    }

    // POST /auth/verify-otp   {"email": "...", "otp": "123456"}
    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, String>> verifyOtp(@RequestBody ResetRequest request) {
        passwordResetService.verifyOtp(request.getEmail(), request.getOtp());
        return ResponseEntity.ok(Map.of("message", "Code verified"));
    }

    // POST /auth/reset-password   {"email": "...", "otp": "123456", "newPassword": "..."}
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody ResetRequest request) {
        passwordResetService.resetPassword(
                request.getEmail(), request.getOtp(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("message", "Password changed. You can log in now"));
    }
}