package com.hostel.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class ComplaintStatusRequest {

    @NotNull(message = "Complaint ID is required.")
    private Long complaintId;

    @NotBlank(message = "Status is required.")
    @Pattern(regexp = "OPEN|IN_PROGRESS|RESOLVED", message = "Status must be OPEN, IN_PROGRESS, or RESOLVED.")
    private String status;

    @NotBlank(message = "Admin update message is required.")
    @Size(min = 3, max = 1000, message = "Update message must be between 3 and 1000 characters.")
    private String message;

    public ComplaintStatusRequest() {
    }

    public Long getComplaintId() {
        return complaintId;
    }

    public void setComplaintId(Long complaintId) {
        this.complaintId = complaintId;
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
}
