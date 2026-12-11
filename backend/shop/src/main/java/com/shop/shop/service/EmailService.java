package com.shop.shop.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    // required = false: the app still starts when no mail server is configured
    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendOtp(String to, String otp, int minutes) {

        // Development mode: show the code in the terminal instead of sending an email
        if (!mailEnabled || mailSender == null) {
            System.out.println("[DEV] Password reset code for " + to + ": " + otp);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(to);
            message.setSubject("Your My Shop password reset code");
            message.setText("Your code is: " + otp
                    + "\n\nIt expires in " + minutes + " minutes."
                    + "\nIf you did not ask for this, you can ignore this email.");
            mailSender.send(message);
        } catch (Exception e) {
            // We do not tell the customer, so the answer never reveals which emails exist
            System.out.println("Could not send email: " + e.getMessage());
        }
    }
}