package com.eden.scholarship.modules.application.controller;

import com.eden.scholarship.dto.ScholarshipApplicationDTO;
import com.eden.scholarship.modules.application.service.ApplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Internal inter-service endpoints consumed by verification-service (verifier queue),
 * scholarship-service (org dashboards, reports) and auth-service (owner portal).
 * Not exposed through the gateway to external clients.
 */
@RestController
@CrossOrigin(origins = "*")
public class ApplicationInternalController {

    @Autowired
    private ApplicationService applicationService;

    @GetMapping("/api/applications/internal/{id}")
    public ResponseEntity<ScholarshipApplicationDTO> getInternalById(@PathVariable Long id,
                                                                     @RequestParam(required = false) Long organizationId) {
        ScholarshipApplicationDTO dto = applicationService.getApplicationById(id);
        // IDOR guard: when a tenant context is supplied, enforce ownership.
        if (organizationId != null && dto.getOrganizationId() != null
                && !organizationId.equals(dto.getOrganizationId())) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(dto);
    }

    /** Internal status update (withdrawals and lifecycle moves by other services). */
    @org.springframework.web.bind.annotation.PatchMapping("/api/applications/internal/{id}/status")
    public ResponseEntity<ScholarshipApplicationDTO> updateStatusInternal(@PathVariable Long id,
                                                                          @RequestParam String status,
                                                                          @RequestParam(required = false) String remarks) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(id, status, remarks));
    }

    @GetMapping("/api/applications/internal/organization/{organizationId}")
    public ResponseEntity<List<ScholarshipApplicationDTO>> getForOrganization(
            @PathVariable Long organizationId,
            @RequestParam(required = false) String statuses) {
        List<ScholarshipApplicationDTO> result;
        if (statuses != null && !statuses.isBlank()) {
            List<String> statusList = List.of(statuses.split(","));
            result = applicationService.getApplicationsForOrganizationByStatus(organizationId, statusList);
        } else {
            result = applicationService.getApplicationsForOrganization(organizationId);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/api/applications/internal/organization/{organizationId}/status-counts")
    public ResponseEntity<Map<String, Long>> getOrgStatusCounts(@PathVariable Long organizationId) {
        return ResponseEntity.ok(applicationService.getStatusCountsForOrganization(organizationId));
    }

    @GetMapping("/api/applications/internal/status-counts")
    public ResponseEntity<Map<String, Long>> getAllStatusCounts() {
        return ResponseEntity.ok(applicationService.getStatusCountsForAll());
    }

    /** Student-scoped application proxy for the student portal. */
    @GetMapping("/api/applications/internal/student/{studentId}")
    public ResponseEntity<List<ScholarshipApplicationDTO>> getForStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(applicationService.getApplicationsForStudent(studentId));
    }

    @GetMapping("/api/applications/internal/student/{studentId}/status-counts")
    public ResponseEntity<Map<String, Long>> getStudentStatusCounts(@PathVariable Long studentId) {
        return ResponseEntity.ok(applicationService.getStatusCountsForStudent(studentId));
    }

    /**
     * Platform-wide application statistics: totals, per-scholarship counts and monthly trends.
     * Used by admin dashboards and the reporting module.
     */
    @GetMapping("/api/applications/internal/stats")
    public ResponseEntity<Map<String, Object>> getPlatformStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("total", applicationService.getTotalApplicationCount());
        stats.put("statusCounts", applicationService.getStatusCountsForAll());

        Map<Long, Long> perScholarship = applicationService.getApplicationCountsByScholarship();
        stats.put("perScholarshipCounts", perScholarship.entrySet().stream()
                .collect(java.util.stream.Collectors.toMap(e -> String.valueOf(e.getKey()), Map.Entry::getValue)));

        stats.put("monthlyTrend", applicationService.getApplicationTrendByMonth());
        return ResponseEntity.ok(stats);
    }

    /** Org-scoped statistics for owner dashboards. */
    @GetMapping("/api/applications/internal/organization/{organizationId}/stats")
    public ResponseEntity<Map<String, Object>> getOrgStats(@PathVariable Long organizationId) {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("total", applicationService.getApplicationCountForOrganization(organizationId));
        stats.put("statusCounts", applicationService.getStatusCountsForOrganization(organizationId));
        stats.put("monthlyTrend", applicationService.getApplicationTrendByMonthForOrganization(organizationId));
        return ResponseEntity.ok(stats);
    }
}
