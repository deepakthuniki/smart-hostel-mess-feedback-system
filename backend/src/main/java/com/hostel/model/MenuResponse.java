package com.hostel.model;

import java.time.LocalDate;

public class MenuResponse {

    private Long menuId;
    private Long mealId;
    private String mealName;
    private String description;
    private LocalDate menuDate;
    private String mealType;
    private Double averageRating;
    private Long feedbackCount;

    public MenuResponse() {
    }

    public MenuResponse(Long menuId, Long mealId, String mealName, String description,
                        LocalDate menuDate, String mealType, Double averageRating, Long feedbackCount) {
        this.menuId = menuId;
        this.mealId = mealId;
        this.mealName = mealName;
        this.description = description;
        this.menuDate = menuDate;
        this.mealType = mealType;
        this.averageRating = averageRating;
        this.feedbackCount = feedbackCount;
    }

    public Long getMenuId() {
        return menuId;
    }

    public void setMenuId(Long menuId) {
        this.menuId = menuId;
    }

    public Long getMealId() {
        return mealId;
    }

    public void setMealId(Long mealId) {
        this.mealId = mealId;
    }

    public String getMealName() {
        return mealName;
    }

    public void setMealName(String mealName) {
        this.mealName = mealName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDate getMenuDate() {
        return menuDate;
    }

    public void setMenuDate(LocalDate menuDate) {
        this.menuDate = menuDate;
    }

    public String getMealType() {
        return mealType;
    }

    public void setMealType(String mealType) {
        this.mealType = mealType;
    }

    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }

    public Long getFeedbackCount() {
        return feedbackCount;
    }

    public void setFeedbackCount(Long feedbackCount) {
        this.feedbackCount = feedbackCount;
    }
}
