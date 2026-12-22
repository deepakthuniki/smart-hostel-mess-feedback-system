package com.hostel.model;

public class AnalyticsSummary {

    private long totalStudents;
    private long totalFeedback;
    private long totalComplaints;
    private long openComplaints;
    private long inProgressComplaints;
    private long resolvedComplaints;
    private double averageFoodRating;

    public AnalyticsSummary() {
    }

    public AnalyticsSummary(long totalStudents, long totalFeedback, long totalComplaints,
                            long openComplaints, long inProgressComplaints, long resolvedComplaints,
                            double averageFoodRating) {
        this.totalStudents = totalStudents;
        this.totalFeedback = totalFeedback;
        this.totalComplaints = totalComplaints;
        this.openComplaints = openComplaints;
        this.inProgressComplaints = inProgressComplaints;
        this.resolvedComplaints = resolvedComplaints;
        this.averageFoodRating = averageFoodRating;
    }

    public long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public long getTotalFeedback() {
        return totalFeedback;
    }

    public void setTotalFeedback(long totalFeedback) {
        this.totalFeedback = totalFeedback;
    }

    public long getTotalComplaints() {
        return totalComplaints;
    }

    public void setTotalComplaints(long totalComplaints) {
        this.totalComplaints = totalComplaints;
    }

    public long getOpenComplaints() {
        return openComplaints;
    }

    public void setOpenComplaints(long openComplaints) {
        this.openComplaints = openComplaints;
    }

    public long getInProgressComplaints() {
        return inProgressComplaints;
    }

    public void setInProgressComplaints(long inProgressComplaints) {
        this.inProgressComplaints = inProgressComplaints;
    }

    public long getResolvedComplaints() {
        return resolvedComplaints;
    }

    public void setResolvedComplaints(long resolvedComplaints) {
        this.resolvedComplaints = resolvedComplaints;
    }

    public double getAverageFoodRating() {
        return averageFoodRating;
    }

    public void setAverageFoodRating(double averageFoodRating) {
        this.averageFoodRating = averageFoodRating;
    }
}
