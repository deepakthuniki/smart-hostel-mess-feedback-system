package com.hostel.controller;

import com.hostel.model.FeedbackRequest;
import com.hostel.model.FeedbackResponse;
import com.hostel.model.LoginUserDetails;
import com.hostel.service.FeedbackService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * REST endpoints for student meal rating submissions
 * and administrator feedback review and filtering.
 */
@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final FeedbackService feedbackService;

    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<FeedbackResponse> createFeedback(
            @AuthenticationPrincipal LoginUserDetails principal,
            @Valid @RequestBody FeedbackRequest payload) {
        FeedbackResponse saved = feedbackService.submitFeedback(principal.getUserId(), payload);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<FeedbackResponse>> fetchOwnFeedback(
            @AuthenticationPrincipal LoginUserDetails principal) {
        return ResponseEntity.ok(feedbackService.getMyFeedback(principal.getUserId()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<FeedbackResponse>> fetchFilteredFeedback(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String mealType,
            @RequestParam(required = false) Integer maxRating,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(feedbackService.getAllFeedback(date, mealType, maxRating, search));
    }
}
