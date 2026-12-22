package com.hostel.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ComplaintRequest {

    @NotBlank(message = "Complaint title is required.")
    @Size(min = 4, max = 200, message = "Complaint title must be between 4 and 200 characters.")
    private String title;

    @NotBlank(message = "Complaint description is required.")
    @Size(min = 10, max = 2000, message = "Complaint description must be between 10 and 2000 characters.")
    private String description;

    public ComplaintRequest() {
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
}
