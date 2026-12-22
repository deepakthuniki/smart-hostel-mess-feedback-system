package com.hostel.controller;

import com.hostel.model.RegistrationRequest;
import com.hostel.model.User;
import com.hostel.service.RegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/register")
public class RegistrationController {

    private final RegistrationService registrationService;

    public RegistrationController(RegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody RegistrationRequest request) {
        User created = registrationService.registerStudent(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Student registered successfully.",
                "user", created
        ));
    }
}
