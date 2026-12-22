package com.hostel.model;

import java.time.LocalDate;

public class WeeklyFeedbackAnalytics {

    private LocalDate feedbackDay;
    private String label;
    private double averageRating;
    private long feedbackCount;

    public WeeklyFeedbackAnalytics() {
    }

    public WeeklyFeedbackAnalytics(LocalDate feedbackDay, String label,
                                   double averageRating, long feedbackCount) {
        this.feedbackDay = feedbackDay;
        this.label = label;
        this.averageRating = averageRating;
        this.feedbackCount = feedbackCount;
    }

    public LocalDate getFeedbackDay() {
        return feedbackDay;
    }

    public void setFeedbackDay(LocalDate feedbackDay) {
        this.feedbackDay = feedbackDay;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public long getFeedbackCount() {
        return feedbackCount;
    }

    public void setFeedbackCount(long feedbackCount) {
        this.feedbackCount = feedbackCount;
    }
}
