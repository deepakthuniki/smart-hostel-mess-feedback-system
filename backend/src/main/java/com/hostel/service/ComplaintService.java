package com.hostel.service;

import com.hostel.exception.ForbiddenAccessException;
import com.hostel.exception.ResourceNotFoundException;
import com.hostel.model.ComplaintRequest;
import com.hostel.model.ComplaintResponse;
import com.hostel.model.ComplaintStatusRequest;
import com.hostel.model.ComplaintUpdateResponse;
import com.hostel.model.LoginUserDetails;
import com.hostel.repository.ComplaintRepository;
import com.hostel.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;

    public ComplaintService(ComplaintRepository complaintRepository, UserRepository userRepository) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ComplaintResponse submitComplaint(Long authenticatedUserId, ComplaintRequest request) {
        Long complaintId = complaintRepository.save(
                authenticatedUserId,
                request.getTitle(),
                request.getDescription(),
                "OPEN"
        );
        return complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalStateException("Failed to retrieve newly created complaint."));
    }

    public List<ComplaintResponse> getMyComplaints(Long authenticatedUserId) {
        return complaintRepository.findByUserId(authenticatedUserId);
    }

    public List<ComplaintResponse> getAllComplaints(String status, String search) {
        String normalizedStatus = normalizeStatus(status);
        return complaintRepository.findAll(normalizedStatus, search);
    }

    public List<ComplaintResponse> getStudentComplaintsForAdmin(Long studentUserId) {
        userRepository.findPublicById(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + studentUserId));
        return complaintRepository.findByUserId(studentUserId);
    }

    public List<ComplaintUpdateResponse> getComplaintHistory(Long complaintId, LoginUserDetails currentUser) {
        ComplaintResponse complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with ID: " + complaintId));

        boolean isAdmin = "ADMIN".equalsIgnoreCase(currentUser.getRole());
        boolean isOwner = complaint.getUserId().equals(currentUser.getUserId());
        if (!isAdmin && !isOwner) {
            throw new ForbiddenAccessException("You are not authorized to view another student's complaint history.");
        }

        return complaintRepository.findHistoryByComplaintId(complaintId);
    }

    @Transactional
    public ComplaintUpdateResponse updateComplaintStatus(Long authenticatedAdminId, ComplaintStatusRequest request) {
        complaintRepository.findById(request.getComplaintId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Complaint not found with ID: " + request.getComplaintId()));

        String normalizedStatus = request.getStatus().trim().toUpperCase(Locale.ROOT);
        complaintRepository.updateStatus(request.getComplaintId(), normalizedStatus);
        Long updateId = complaintRepository.saveUpdate(
                request.getComplaintId(),
                authenticatedAdminId,
                normalizedStatus,
                request.getMessage()
        );

        return complaintRepository.findUpdateById(updateId)
                .orElseThrow(() -> new IllegalStateException("Failed to retrieve complaint status update."));
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        String normalized = status.trim().toUpperCase(Locale.ROOT);
        if (!normalized.equals("OPEN") && !normalized.equals("IN_PROGRESS") && !normalized.equals("RESOLVED")) {
            throw new IllegalArgumentException("Invalid status. Allowed values: OPEN, IN_PROGRESS, RESOLVED.");
        }
        return normalized;
    }
}
