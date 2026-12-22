package com.hostel.model;

public class MealResponse {

    private Long mealId;
    private String mealName;
    private String description;

    public MealResponse() {
    }

    public MealResponse(Long mealId, String mealName, String description) {
        this.mealId = mealId;
        this.mealName = mealName;
        this.description = description;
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
}
