package com.hostel.controller;

import com.hostel.model.ComplaintRequest;
import com.hostel.model.ComplaintResponse;
import com.hostel.model.ComplaintStatusRequest;
import com.hostel.model.ComplaintUpdateResponse;
import com.hostel.model.LoginUserDetails;
import com.hostel.model.RecurringComplaintAnalytics;
import com.hostel.service.AnalyticsService;
import com.hostel.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST endpoints covering student complaint submission/tracking
 * and administrator complaint resolution, history, and recurring analytics.
 */
@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;
    private final AnalyticsService analyticsService;

    public ComplaintController(ComplaintService complaintService, AnalyticsService analyticsService) {
        this.complaintService = complaintService;
        this.analyticsService = analyticsService;
    }

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ComplaintResponse> fileComplaint(
            @AuthenticationPrincipal LoginUserDetails principal,
            @Valid @RequestBody ComplaintRequest payload) {
        ComplaintResponse created = complaintService.submitComplaint(principal.getUserId(), payload);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<ComplaintResponse>> fetchOwnComplaints(
            @AuthenticationPrincipal LoginUserDetails principal) {
        return ResponseEntity.ok(complaintService.getMyComplaints(principal.getUserId()));
    }

    @GetMapping("/{complaintId}/history")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
    public ResponseEntity<List<ComplaintUpdateResponse>> fetchComplaintTimeline(
            @PathVariable Long complaintId,
            @AuthenticationPrincipal LoginUserDetails principal) {
        return ResponseEntity.ok(complaintService.getComplaintHistory(complaintId, principal));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ComplaintResponse>> fetchAllComplaints(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(complaintService.getAllComplaints(status, search));
    }

    @GetMapping("/admin/students/{userId}/complaints")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ComplaintResponse>> fetchStudentComplaints(@PathVariable Long userId) {
        return ResponseEntity.ok(complaintService.getStudentComplaintsForAdmin(userId));
    }

    @PostMapping("/update-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ComplaintUpdateResponse> changeComplaintStatus(
            @AuthenticationPrincipal LoginUserDetails principal,
            @Valid @RequestBody ComplaintStatusRequest payload) {
        return ResponseEntity.ok(complaintService.updateComplaintStatus(principal.getUserId(), payload));
    }

    @GetMapping("/analytics/recurring")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<RecurringComplaintAnalytics>> fetchRecurringComplaintStats() {
        return ResponseEntity.ok(analyticsService.getRecurringComplaints());
    }
}
