package com.hostel.model;

import java.time.LocalDateTime;

public class RecurringComplaintAnalytics {

    private String category;
    private long complaintCount;
    private long openCount;
    private double percentage;
    private LocalDateTime latestReportedAt;

    public RecurringComplaintAnalytics() {
    }

    public RecurringComplaintAnalytics(String category, long complaintCount, long openCount,
                                       double percentage, LocalDateTime latestReportedAt) {
        this.category = category;
        this.complaintCount = complaintCount;
        this.openCount = openCount;
        this.percentage = percentage;
        this.latestReportedAt = latestReportedAt;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public long getComplaintCount() {
        return complaintCount;
    }

    public void setComplaintCount(long complaintCount) {
        this.complaintCount = complaintCount;
    }

    public long getOpenCount() {
        return openCount;
    }

    public void setOpenCount(long openCount) {
        this.openCount = openCount;
    }

    public double getPercentage() {
        return percentage;
    }

    public void setPercentage(double percentage) {
        this.percentage = percentage;
    }

    public LocalDateTime getLatestReportedAt() {
        return latestReportedAt;
    }

    public void setLatestReportedAt(LocalDateTime latestReportedAt) {
        this.latestReportedAt = latestReportedAt;
    }
}
