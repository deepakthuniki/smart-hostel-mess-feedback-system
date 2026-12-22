package com.hostel.service;

import com.hostel.exception.DuplicateResourceException;
import com.hostel.model.RegistrationRequest;
import com.hostel.model.User;
import com.hostel.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class RegistrationService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public RegistrationService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User registerStudent(RegistrationRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        String trimmedName = request.getFullName().trim();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email address already exists.");
        }

        User newUser = new User();
        newUser.setFullName(trimmedName);
        newUser.setEmail(normalizedEmail);
        newUser.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        // Self-registration is strictly limited to the STUDENT role
        newUser.setRole("STUDENT");
        newUser.setActive(true);

        Long userId = userRepository.save(newUser);
        return userRepository.findPublicById(userId)
                .orElseThrow(() -> new IllegalStateException("Failed to retrieve newly registered user."));
    }
}
