package com.hostel.model;

public class MealRatingAnalytics {

    private Long mealId;
    private String mealName;
    private String mealType;
    private double averageRating;
    private long ratingCount;
    private boolean lowRated;

    public MealRatingAnalytics() {
    }

    public MealRatingAnalytics(Long mealId, String mealName, String mealType,
                               double averageRating, long ratingCount, boolean lowRated) {
        this.mealId = mealId;
        this.mealName = mealName;
        this.mealType = mealType;
        this.averageRating = averageRating;
        this.ratingCount = ratingCount;
        this.lowRated = lowRated;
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

    public String getMealType() {
        return mealType;
    }

    public void setMealType(String mealType) {
        this.mealType = mealType;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public long getRatingCount() {
        return ratingCount;
    }

    public void setRatingCount(long ratingCount) {
        this.ratingCount = ratingCount;
    }

    public boolean isLowRated() {
        return lowRated;
    }

    public void setLowRated(boolean lowRated) {
        this.lowRated = lowRated;
    }
}
