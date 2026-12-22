package com.hostel.model;

import java.time.LocalDateTime;

public class ComplaintUpdateResponse {

    private Long updateId;
    private Long complaintId;
    private Long adminId;
    private String adminName;
    private String status;
    private String message;
    private LocalDateTime updatedAt;

    public ComplaintUpdateResponse() {
    }

    public ComplaintUpdateResponse(Long updateId, Long complaintId, Long adminId, String adminName,
                                   String status, String message, LocalDateTime updatedAt) {
        this.updateId = updateId;
        this.complaintId = complaintId;
        this.adminId = adminId;
        this.adminName = adminName;
        this.status = status;
        this.message = message;
        this.updatedAt = updatedAt;
    }

    public Long getUpdateId() {
        return updateId;
    }

    public void setUpdateId(Long updateId) {
        this.updateId = updateId;
    }

    public Long getComplaintId() {
        return complaintId;
    }

    public void setComplaintId(Long complaintId) {
        this.complaintId = complaintId;
    }

    public Long getAdminId() {
        return adminId;
    }

    public void setAdminId(Long adminId) {
        this.adminId = adminId;
    }

    public String getAdminName() {
        return adminName;
    }

    public void setAdminName(String adminName) {
        this.adminName = adminName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
