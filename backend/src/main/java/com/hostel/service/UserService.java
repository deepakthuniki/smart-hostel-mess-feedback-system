package com.hostel.service;

import com.hostel.exception.ResourceNotFoundException;
import com.hostel.model.User;
import com.hostel.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<User> getAllUsers(String search, String role) {
        return userRepository.findAllUsers(search, role);
    }

    public User getUserById(Long userId) {
        return userRepository.findPublicById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
    }
}
