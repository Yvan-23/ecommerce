package com.shop.shop.service;

import com.shop.shop.model.PasswordResetOtp;
import com.shop.shop.model.User;
import com.shop.shop.repository.PasswordResetOtpRepository;
import com.shop.shop.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class PasswordResetService {

    private static final int OTP_MINUTES = 10;
    private static final int MAX_ATTEMPTS = 5;
    private static final int COOLDOWN_SECONDS = 60;
    private static final String INVALID = "Invalid or expired code";

    private final SecureRandom random = new SecureRandom();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetOtpRepository otpRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    @Autowired
    private UserService userService;

    // Step 1: create a code and email it
    @Transactional
    public void requestOtp(String emailInput) {
        String email = clean(emailInput);

        // Unknown email: do nothing, and the controller answers the same way
        Optional<User> user = userRepository.findByEmail(email);
        if (user.isEmpty()) {
            return;
        }

        PasswordResetOtp record = otpRepository.findByEmail(email)
                .orElse(new PasswordResetOtp());
        LocalDateTime now = LocalDateTime.now();

        // Rule: one new code per minute
        if (record.getCreatedAt() != null
                && record.getCreatedAt().plusSeconds(COOLDOWN_SECONDS).isAfter(now)) {
            return;
        }

        // A random 6-digit code, like 042917
        String otp = String.format("%06d", random.nextInt(1_000_000));

        record.setEmail(email);
        record.setOtpHash(passwordEncoder.encode(otp));   // saved scrambled
        record.setCreatedAt(now);
        record.setExpiresAt(now.plusMinutes(OTP_MINUTES));
        record.setAttempts(0);
        otpRepository.save(record);

        emailService.sendOtp(email, otp, OTP_MINUTES);
    }

    // Step 2: check the code (the page uses this to move to the next screen)
    // noRollbackFor: when we throw an error, the "attempts + 1" must still be saved
    @Transactional(noRollbackFor = RuntimeException.class)
    public void verifyOtp(String emailInput, String otp) {
        checkOtp(clean(emailInput), otp);
    }

    // Step 3: check the code again, then set the new password
    @Transactional(noRollbackFor = RuntimeException.class)
    public void resetPassword(String emailInput, String otp, String newPassword) {
        String email = clean(emailInput);
        PasswordResetOtp record = checkOtp(email, otp);

        userService.checkPassword(newPassword);   // same strength rules as registration

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(INVALID));
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        otpRepository.delete(record);              // a code works only once
    }

    // The shared checks: exists, not expired, not too many tries, matches
    private PasswordResetOtp checkOtp(String email, String otp) {
        PasswordResetOtp record = otpRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(INVALID));

        if (record.getExpiresAt().isBefore(LocalDateTime.now())) {
            otpRepository.delete(record);
            throw new RuntimeException(INVALID);
        }

        if (record.getAttempts() >= MAX_ATTEMPTS) {
            otpRepository.delete(record);
            throw new RuntimeException("Too many wrong attempts. Please request a new code");
        }

        if (otp == null || !passwordEncoder.matches(otp.trim(), record.getOtpHash())) {
            record.setAttempts(record.getAttempts() + 1);
            otpRepository.save(record);
            throw new RuntimeException(INVALID);
        }

        return record;
    }

    private String clean(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }
}