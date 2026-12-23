package com.eden.scholarship.modules.organization.controller;

import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.organization.entity.Organization;
import com.eden.scholarship.modules.organization.repository.OrganizationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * ORGANIZATION_ADMIN approval workflow for organizations.
 * Replaces AdminCommitteeController.
 */
@RestController
@RequestMapping("/api/admin/organizations")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ORGANIZATION_ADMIN') or hasRole('SUPER_ADMIN')")
public class AdminOrganizationController {

    @Autowired
    private OrganizationRepository organizationRepository;

    @Value("${services.auth-service.url:http://localhost:8081}")
    private String authServiceUrl;

    @Value("${services.notification-service.url:http://localhost:8086}")
    private String notificationServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd MMM yyyy");

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getOrganizationsList() {
        List<Organization> list = organizationRepository.findAll();
        List<Map<String, Object>> result = list.stream().map(this::mapToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Map<String, Object>>> getPendingOrganizations() {
        List<Organization> list = organizationRepository.findAll().stream()
                .filter(o -> o.getVerificationStatus() == null || "PENDING".equalsIgnoreCase(o.getVerificationStatus()))
                .collect(Collectors.toList());
        List<Map<String, Object>> result = list.stream().map(this::mapToDTO).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getOrganizationDetail(@PathVariable Long id) {
        Organization o = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with ID: " + id));

        Map<String, Object> map = mapToDTO(o);
        map.put("address", o.getOfficeAddress());
        map.put("officialWebsite", o.getWebsite());
        map.put("taxIdNumber", o.getPanNumber() != null ? o.getPanNumber() : o.getTaxIdentifier());
        map.put("rejectionReason", o.getRejectionReason());

        return ResponseEntity.ok(map);
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveOrganization(@PathVariable Long id) {
        return processApproval(id, "APPROVED", null);
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectOrganization(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> body
    ) {
        String reason = body != null && body.get("reason") != null ? body.get("reason").toString() : "Application rejected by Organization Admin.";
        return processApproval(id, "REJECTED", reason);
    }

    @PutMapping("/{id}/verify")
    public ResponseEntity<Map<String, Object>> updateOrganizationVerification(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        String status = body.get("status") != null ? body.get("status").toString().toUpperCase() : "APPROVED";
        String reason = body.get("reason") != null ? body.get("reason").toString() : null;
        return processApproval(id, status, reason);
    }

    private ResponseEntity<Map<String, Object>> processApproval(Long id, String status, String reason) {
        Organization o = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with ID: " + id));

        String upperStatus = status.toUpperCase();
        o.setVerificationStatus(upperStatus);
        if ("REJECTED".equals(upperStatus)) {
            o.setRejectionReason(reason);
        }
        organizationRepository.save(o);

        // Sync the owner user account in auth-service (role is already ORGANIZATION_OWNER; flip status)
        String targetEmail = o.getOfficialEmail() != null ? o.getOfficialEmail() : o.getEmail();
        String targetUserStatus = ("APPROVED".equals(upperStatus) || "VERIFIED".equals(upperStatus)) ? "ACTIVE" : ("REJECTED".equals(upperStatus) ? "REJECTED" : "PENDING");

        Map<String, Object> authSyncResponse = null;
        try {
            Map<String, Object> syncReq = new HashMap<>();
            syncReq.put("email", targetEmail);
            syncReq.put("userId", o.getUserId());
            syncReq.put("status", targetUserStatus);
            syncReq.put("role", "ORGANIZATION_OWNER");

            String syncUrl = authServiceUrl + "/api/auth/internal/users/status";
            restTemplate.put(syncUrl, syncReq);
            authSyncResponse = Map.of("status", targetUserStatus, "role", "ORGANIZATION_OWNER", "synced", true);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to synchronize user account status with auth-service: " + e.getMessage(), e);
        }

        // Best-effort notification email
        try {
            Map<String, Object> emailReq = new HashMap<>();
            emailReq.put("to", targetEmail);
            emailReq.put("recipientName", (o.getFirstName() != null ? o.getFirstName() + " " + o.getLastName() : "Organization Representative"));
            emailReq.put("organizationName", o.getOrganizationName() != null ? o.getOrganizationName() : "Your Organization");

            if ("APPROVED".equals(upperStatus) || "VERIFIED".equals(upperStatus)) {
                emailReq.put("subject", "Organization Application Approved - Eden Platform");
                emailReq.put("body", "Congratulations! Your organization application for " + o.getOrganizationName() + " has been APPROVED. You can now sign in to your Organization Owner dashboard.");
                restTemplate.postForLocation(notificationServiceUrl + "/api/notifications/email/send", emailReq);
            } else if ("REJECTED".equals(upperStatus)) {
                emailReq.put("subject", "Organization Application Decision - Eden Platform");
                emailReq.put("body", "Your organization application for " + o.getOrganizationName() + " was REJECTED. Reason: " + (reason != null ? reason : "Did not meet criteria"));
                restTemplate.postForLocation(notificationServiceUrl + "/api/notifications/email/send", emailReq);
            }
        } catch (Exception ignored) {
            // best-effort
        }

        return ResponseEntity.ok(Map.of(
                "message", "Organization application status updated to " + upperStatus,
                "id", id,
                "userId", o.getUserId() != null ? o.getUserId() : 0,
                "verificationStatus", upperStatus,
                "email", targetEmail != null ? targetEmail : "",
                "authSyncResponse", authSyncResponse
        ));
    }

    private Map<String, Object> mapToDTO(Organization o) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", o.getId());
        map.put("userId", o.getUserId());
        map.put("organizationName", o.getOrganizationName() != null ? o.getOrganizationName() : "Organization");
        map.put("organizationType", o.getOrganizationType() != null ? o.getOrganizationType() : "Trust / Foundation");
        map.put("officialEmail", o.getOfficialEmail() != null ? o.getOfficialEmail() : o.getEmail());
        map.put("email", o.getOfficialEmail() != null ? o.getOfficialEmail() : o.getEmail());
        map.put("firstName", o.getFirstName());
        map.put("lastName", o.getLastName());
        map.put("designation", o.getDesignation());
        map.put("employeeId", o.getEmployeeId());
        map.put("registrationNumber", o.getRegistrationNumber() != null ? o.getRegistrationNumber() : "N/A");
        map.put("verificationStatus", o.getVerificationStatus() != null ? o.getVerificationStatus() : "PENDING");
        map.put("registeredDate", o.getCreatedAt() != null ? o.getCreatedAt().format(DATE_FORMATTER) : "N/A");
        map.put("phone", o.getOfficialPhone() != null ? o.getOfficialPhone() : o.getPhone());
        return map;
    }
}
