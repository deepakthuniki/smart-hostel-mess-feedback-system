package com.hostel.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class FeedbackResponse {

    private Long feedbackId;
    private Long userId;
    private String studentName;
    private String studentEmail;
    private Long menuId;
    private Long mealId;
    private String mealName;
    private String mealType;
    private LocalDate menuDate;
    private Integer rating;
    private String comments;
    private LocalDateTime feedbackDate;

    public FeedbackResponse() {
    }

    public FeedbackResponse(Long feedbackId, Long userId, String studentName, String studentEmail,
                            Long menuId, Long mealId, String mealName, String mealType,
                            LocalDate menuDate, Integer rating, String comments, LocalDateTime feedbackDate) {
        this.feedbackId = feedbackId;
        this.userId = userId;
        this.studentName = studentName;
        this.studentEmail = studentEmail;
        this.menuId = menuId;
        this.mealId = mealId;
        this.mealName = mealName;
        this.mealType = mealType;
        this.menuDate = menuDate;
        this.rating = rating;
        this.comments = comments;
        this.feedbackDate = feedbackDate;
    }

    public Long getFeedbackId() {
        return feedbackId;
    }

    public void setFeedbackId(Long feedbackId) {
        this.feedbackId = feedbackId;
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

    public String getMealType() {
        return mealType;
    }

    public void setMealType(String mealType) {
        this.mealType = mealType;
    }

    public LocalDate getMenuDate() {
        return menuDate;
    }

    public void setMenuDate(LocalDate menuDate) {
        this.menuDate = menuDate;
    }

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }

    public LocalDateTime getFeedbackDate() {
        return feedbackDate;
    }

    public void setFeedbackDate(LocalDateTime feedbackDate) {
        this.feedbackDate = feedbackDate;
    }
}
