package com.hostel.model;

import java.time.LocalDateTime;

public class ComplaintResponse {

    private Long complaintId;
    private Long userId;
    private String studentName;
    private String studentEmail;
    private String title;
    private String description;
    private String status;
    private LocalDateTime complaintDate;
    private int updateCount;

    public ComplaintResponse() {
    }

    public ComplaintResponse(Long complaintId, Long userId, String studentName, String studentEmail,
                             String title, String description, String status,
                             LocalDateTime complaintDate, int updateCount) {
        this.complaintId = complaintId;
        this.userId = userId;
        this.studentName = studentName;
        this.studentEmail = studentEmail;
        this.title = title;
        this.description = description;
        this.status = status;
        this.complaintDate = complaintDate;
        this.updateCount = updateCount;
    }

    public Long getComplaintId() {
        return complaintId;
    }

    public void setComplaintId(Long complaintId) {
        this.complaintId = complaintId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getStudentEmail() {
        return studentEmail;
    }

    public void setStudentEmail(String studentEmail) {
        this.studentEmail = studentEmail;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getComplaintDate() {
        return complaintDate;
    }

    public void setComplaintDate(LocalDateTime complaintDate) {
        this.complaintDate = complaintDate;
    }

    public int getUpdateCount() {
        return updateCount;
    }

    public void setUpdateCount(int updateCount) {
        this.updateCount = updateCount;
    }
}
