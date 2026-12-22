package com.hostel.service;

import com.hostel.exception.DuplicateResourceException;
import com.hostel.exception.InvalidOperationException;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.model.MealResponse;
import com.hostel.model.MenuRequest;
import com.hostel.model.MenuResponse;
import com.hostel.repository.MenuRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
public class MenuService {

    private final MenuRepository menuRepository;

    public MenuService(MenuRepository menuRepository) {
        this.menuRepository = menuRepository;
    }

    public List<MealResponse> getAllMeals() {
        return menuRepository.findAllMeals();
    }

    public List<MenuResponse> getMenus(LocalDate date, String mealType,
                                       LocalDate startDate, LocalDate endDate, Boolean upcoming) {
        String normalizedMealType = normalizeMealType(mealType);
        return menuRepository.findMenus(date, normalizedMealType, startDate, endDate, upcoming);
    }

    public List<MenuResponse> getTodayMenu() {
        return menuRepository.findMenuByDate(LocalDate.now());
    }

    @Transactional
    public MenuResponse createMenu(MenuRequest request) {
        String mealType = request.getMealType().trim().toUpperCase(Locale.ROOT);
        Long mealId = resolveMealId(request);

        if (menuRepository.existsDuplicateEntry(request.getMenuDate(), mealType, mealId, null)) {
            throw new DuplicateResourceException(
                    "This food item is already scheduled for " + mealType + " on " + request.getMenuDate() + ".");
        }

        Long menuId = menuRepository.save(mealId, request.getMenuDate(), mealType);
        return menuRepository.findById(menuId)
                .orElseThrow(() -> new IllegalStateException("Failed to retrieve newly created menu entry."));
    }

    @Transactional
    public MenuResponse updateMenu(Long menuId, MenuRequest request) {
        menuRepository.findById(menuId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu entry not found with ID: " + menuId));

        String mealType = request.getMealType().trim().toUpperCase(Locale.ROOT);
        Long mealId = resolveMealId(request);

        if (menuRepository.existsDuplicateEntry(request.getMenuDate(), mealType, mealId, menuId)) {
            throw new DuplicateResourceException(
                    "Another menu entry already schedules this meal for " + mealType + " on " + request.getMenuDate() + ".");
        }

        menuRepository.update(menuId, mealId, request.getMenuDate(), mealType);
        return menuRepository.findById(menuId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu entry not found with ID: " + menuId));
    }

    @Transactional
    public void deleteMenu(Long menuId) {
        menuRepository.findById(menuId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu entry not found with ID: " + menuId));

        long feedbackCount = menuRepository.countFeedbackForMenu(menuId);
        if (feedbackCount > 0) {
            throw new InvalidOperationException(
                    "Cannot delete this menu item because " + feedbackCount
                            + " student feedback record(s) reference it.");
        }

        menuRepository.deleteById(menuId);
    }

    private Long resolveMealId(MenuRequest request) {
        if (request.getMealId() != null) {
            MealResponse meal = menuRepository.findMealById(request.getMealId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Meal item not found with ID: " + request.getMealId()));
            if (request.getDescription() != null && !request.getDescription().isBlank()) {
                menuRepository.updateMealDescription(meal.getMealId(), request.getDescription());
            }
            return meal.getMealId();
        }

        if (request.getMealName() == null || request.getMealName().isBlank()) {
            throw new IllegalArgumentException("Either an existing mealId or a new mealName must be provided.");
        }

        return menuRepository.findMealByNameIgnoreCase(request.getMealName())
                .map(existing -> {
                    if (request.getDescription() != null && !request.getDescription().isBlank()) {
                        menuRepository.updateMealDescription(existing.getMealId(), request.getDescription());
                    }
                    return existing.getMealId();
                })
                .orElseGet(() -> menuRepository.createMeal(request.getMealName(), request.getDescription()));
    }

    private String normalizeMealType(String mealType) {
        if (mealType == null || mealType.isBlank()) {
            return null;
        }
        String normalized = mealType.trim().toUpperCase(Locale.ROOT);
        if (!normalized.equals("BREAKFAST") && !normalized.equals("LUNCH") && !normalized.equals("DINNER")) {
            throw new IllegalArgumentException("Invalid meal type. Allowed values: BREAKFAST, LUNCH, DINNER.");
        }
        return normalized;
    }
}
