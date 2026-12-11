package com.shop.shop.service;

import com.shop.shop.model.Role;
import com.shop.shop.model.User;
import com.shop.shop.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // Register a new customer
    public User registerUser(User user) {
        if (user.getName() == null || user.getName().isBlank()) {
            throw new RuntimeException("Name is required");
        }
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new RuntimeException("Email is required");
        }

        // Emails are saved in small letters, so "Amina@Mail.com" and "amina@mail.com" are the same
        String email = user.getEmail().trim().toLowerCase();

        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new RuntimeException("Invalid email address");
        }

        checkPassword(user.getPassword());

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered: " + email);
        }

        user.setId(null);                                             // always a new user
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(user.getPassword())); // scramble it
        user.setRole(Role.CUSTOMER);                                  // nobody can register as admin
        return userRepository.save(user);
    }

    // Find a user by email
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }

    // Rule: at least 6 characters, one capital letter, one special character
    // (public, because the password reset service uses it too)
    public void checkPassword(String password) {
        if (password == null || password.length() < 6) {
            throw new RuntimeException("Password must be at least 6 characters");
        }
        if (!password.matches(".*[A-Z].*")) {
            throw new RuntimeException("Password must contain a capital letter");
        }
        if (!password.matches(".*[^A-Za-z0-9].*")) {
            throw new RuntimeException("Password must contain a special character like @");
        }
    }
}