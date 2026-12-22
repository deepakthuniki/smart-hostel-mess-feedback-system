package com.hostel.service;

import com.hostel.exception.ResourceNotFoundException;
import com.hostel.model.FeedbackRequest;
import com.hostel.model.FeedbackResponse;
import com.hostel.repository.FeedbackRepository;
import com.hostel.repository.MenuRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final MenuRepository menuRepository;

    public FeedbackService(FeedbackRepository feedbackRepository, MenuRepository menuRepository) {
        this.feedbackRepository = feedbackRepository;
        this.menuRepository = menuRepository;
    }

    @Transactional
    public FeedbackResponse submitFeedback(Long authenticatedUserId, FeedbackRequest request) {
        menuRepository.findById(request.getMenuId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Menu item not found with ID: " + request.getMenuId()));

        Long feedbackId = feedbackRepository.save(
                authenticatedUserId,
                request.getMenuId(),
                request.getRating(),
                request.getComments()
        );

        return feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new IllegalStateException("Failed to retrieve submitted feedback."));
    }

    public List<FeedbackResponse> getMyFeedback(Long authenticatedUserId) {
        return feedbackRepository.findByUserId(authenticatedUserId);
    }

    public List<FeedbackResponse> getAllFeedback(LocalDate date, String mealType, Integer maxRating, String search) {
        String normalizedMealType = null;
        if (mealType != null && !mealType.isBlank()) {
            normalizedMealType = mealType.trim().toUpperCase(Locale.ROOT);
            if (!normalizedMealType.equals("BREAKFAST")
                    && !normalizedMealType.equals("LUNCH")
                    && !normalizedMealType.equals("DINNER")) {
                throw new IllegalArgumentException("Invalid meal type. Allowed values: BREAKFAST, LUNCH, DINNER.");
            }
        }
        if (maxRating != null && (maxRating < 1 || maxRating > 5)) {
            throw new IllegalArgumentException("maxRating must be between 1 and 5.");
        }
        return feedbackRepository.findAll(date, normalizedMealType, maxRating, search);
    }
}
