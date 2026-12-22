package com.hostel.controller;

import com.hostel.model.AnalyticsSummary;
import com.hostel.model.ComplaintStatusAnalytics;
import com.hostel.model.MealRatingAnalytics;
import com.hostel.model.WeeklyFeedbackAnalytics;
import com.hostel.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST endpoints exposing aggregated food quality and complaint analytics
 * computed directly from database records for the admin dashboard.
 */
@RestController
@RequestMapping("/api/analytics")
@PreAuthorize("hasRole('ADMIN')")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/summary")
    public ResponseEntity<AnalyticsSummary> fetchDashboardSummary() {
        return ResponseEntity.ok(analyticsService.getSummary());
    }

    @GetMapping("/meal-ratings")
    public ResponseEntity<List<MealRatingAnalytics>> fetchMealRatingBreakdown() {
        return ResponseEntity.ok(analyticsService.getMealRatings());
    }

    @GetMapping("/weekly-feedback")
    public ResponseEntity<List<WeeklyFeedbackAnalytics>> fetchWeeklyFeedbackSeries() {
        return ResponseEntity.ok(analyticsService.getWeeklyFeedback());
    }

    @GetMapping("/complaint-status")
    public ResponseEntity<List<ComplaintStatusAnalytics>> fetchComplaintStatusBreakdown() {
        return ResponseEntity.ok(analyticsService.getComplaintStatusDistribution());
    }
}
