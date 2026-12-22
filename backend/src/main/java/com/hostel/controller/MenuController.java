package com.hostel.controller;

import com.hostel.model.MealResponse;
import com.hostel.model.MenuRequest;
import com.hostel.model.MenuResponse;
import com.hostel.service.MenuService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * REST controller for viewing daily/upcoming hostel mess menus
 * and allowing administrators to manage scheduled meal entries.
 */
@RestController
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping("/api/meals")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
    public ResponseEntity<List<MealResponse>> fetchMealCatalog() {
        return ResponseEntity.ok(menuService.getAllMeals());
    }

    @GetMapping("/api/menu")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
    public ResponseEntity<List<MenuResponse>> fetchMenus(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String mealType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Boolean upcoming) {
        return ResponseEntity.ok(menuService.getMenus(date, mealType, startDate, endDate, upcoming));
    }

    @GetMapping("/api/menu/today")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
    public ResponseEntity<List<MenuResponse>> fetchTodaysMenu() {
        return ResponseEntity.ok(menuService.getTodayMenu());
    }

    @PostMapping("/api/menu")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MenuResponse> addMenuEntry(@Valid @RequestBody MenuRequest payload) {
        MenuResponse saved = menuService.createMenu(payload);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/api/menu/{menuId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MenuResponse> modifyMenuEntry(
            @PathVariable Long menuId,
            @Valid @RequestBody MenuRequest payload) {
        return ResponseEntity.ok(menuService.updateMenu(menuId, payload));
    }

    @DeleteMapping("/api/menu/{menuId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> removeMenuEntry(@PathVariable Long menuId) {
        menuService.deleteMenu(menuId);
        return ResponseEntity.ok(Map.of("message", "Menu entry deleted successfully."));
    }
}
