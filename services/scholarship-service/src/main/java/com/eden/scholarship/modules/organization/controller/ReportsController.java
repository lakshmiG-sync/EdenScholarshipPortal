package com.eden.scholarship.modules.organization.controller;

import com.eden.scholarship.modules.organization.service.OrganizationMemberService;
import com.eden.scholarship.modules.organization.service.ReportsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Reporting module API. Owner reports are scoped to the caller's organization;
 * platform reports require SUPER_ADMIN / ORGANIZATION_ADMIN.
 */
@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportsController {

    @Autowired
    private ReportsService reportsService;

    @Autowired
    private OrganizationMemberService organizationMemberService;

    /** GET /api/reports/organization — full report for the caller's organization. */
    @GetMapping("/organization")
    @PreAuthorize("hasAnyRole('ORGANIZATION_OWNER','VERIFIER','TRANSACTION_MANAGER','SUPER_ADMIN','ORGANIZATION_ADMIN')")
    public ResponseEntity<Map<String, Object>> getOrganizationReport(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long orgId = resolveOrganizationId(authHeader);
        return ResponseEntity.ok(reportsService.getOrganizationReport(orgId));
    }

    /** GET /api/reports/organization/{organizationId} — platform admins may target any org. */
    @GetMapping("/organization/{organizationId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ORGANIZATION_ADMIN')")
    public ResponseEntity<Map<String, Object>> getOrganizationReportForAdmin(@PathVariable Long organizationId) {
        return ResponseEntity.ok(reportsService.getOrganizationReport(organizationId));
    }

    /** GET /api/reports/funding — funding breakdown for the caller's organization. */
    @GetMapping("/funding")
    @PreAuthorize("hasAnyRole('ORGANIZATION_OWNER','VERIFIER','TRANSACTION_MANAGER','SUPER_ADMIN','ORGANIZATION_ADMIN')")
    public ResponseEntity<?> getFundingReport(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long orgId = resolveOrganizationId(authHeader);
        return ResponseEntity.ok(reportsService.getFundingReport(orgId));
    }

    /** GET /api/reports/platform — cross-organization platform report. */
    @GetMapping("/platform")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ORGANIZATION_ADMIN')")
    public ResponseEntity<Map<String, Object>> getPlatformReport() {
        return ResponseEntity.ok(reportsService.getPlatformReport());
    }

    /** GET /api/reports/owner — alias of /organization for the owner portal. */
    @GetMapping("/owner")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<Map<String, Object>> getOwnerReport(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long orgId = resolveOrganizationId(authHeader);
        return ResponseEntity.ok(reportsService.getOrganizationReport(orgId));
    }

    private Long resolveOrganizationId(String authHeader) {
        String email = currentEmail();
        if (email == null) {
            throw new org.springframework.security.access.AccessDeniedException("Authentication required.");
        }
        return organizationMemberService.getOrganizationByEmail(email).getId();
    }

    private String currentEmail() {
        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        return auth != null ? auth.getName() : null;
    }
}
