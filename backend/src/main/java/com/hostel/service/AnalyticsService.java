package com.hostel.service;

import com.hostel.model.AnalyticsSummary;
import com.hostel.model.ComplaintStatusAnalytics;
import com.hostel.model.MealRatingAnalytics;
import com.hostel.model.RecurringComplaintAnalytics;
import com.hostel.model.WeeklyFeedbackAnalytics;
import com.hostel.repository.AnalyticsRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class AnalyticsService {

    private final AnalyticsRepository analyticsRepository;

    public AnalyticsService(AnalyticsRepository analyticsRepository) {
        this.analyticsRepository = analyticsRepository;
    }

    public AnalyticsSummary getSummary() {
        return analyticsRepository.getSummary();
    }

    public List<MealRatingAnalytics> getMealRatings() {
        return analyticsRepository.getMealRatings();
    }

    public List<WeeklyFeedbackAnalytics> getWeeklyFeedback() {
        return analyticsRepository.getWeeklyFeedbackTrends();
    }

    public List<ComplaintStatusAnalytics> getComplaintStatusDistribution() {
        Map<String, Long> counts = analyticsRepository.getComplaintStatusCounts();
        long total = counts.values().stream().mapToLong(Long::longValue).sum();

        List<ComplaintStatusAnalytics> result = new ArrayList<>();
        for (Map.Entry<String, Long> entry : counts.entrySet()) {
            double pct = total == 0
                    ? 0.0
                    : BigDecimal.valueOf((entry.getValue() * 100.0) / total)
                    .setScale(2, RoundingMode.HALF_UP)
                    .doubleValue();
            result.add(new ComplaintStatusAnalytics(entry.getKey(), entry.getValue(), pct));
        }
        return result;
    }

    public List<RecurringComplaintAnalytics> getRecurringComplaints() {
        return analyticsRepository.getRecurringComplaints();
    }
}
