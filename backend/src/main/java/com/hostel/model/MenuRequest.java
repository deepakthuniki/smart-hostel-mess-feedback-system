package com.hostel.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class MenuRequest {

    private Long mealId;

    @Size(max = 120, message = "Meal name must not exceed 120 characters.")
    private String mealName;

    @Size(max = 500, message = "Description must not exceed 500 characters.")
    private String description;

    @NotNull(message = "Menu date is required.")
    private LocalDate menuDate;

    @NotBlank(message = "Meal type is required.")
    @Pattern(regexp = "BREAKFAST|LUNCH|DINNER", message = "Meal type must be BREAKFAST, LUNCH, or DINNER.")
    private String mealType;

    public MenuRequest() {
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
}
