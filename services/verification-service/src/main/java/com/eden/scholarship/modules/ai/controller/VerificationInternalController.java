package com.eden.scholarship.modules.ai.controller;

import com.eden.scholarship.modules.ai.dto.VerificationCaseDTO;
import com.eden.scholarship.modules.ai.service.VerifierPortalService;
import com.eden.scholarship.modules.ai.service.VerificationCaseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Internal inter-service endpoints for organization-scoped verification data.
 * Consumed by scholarship-service (owner portal) and other services.
 */
@RestController
@RequestMapping("/api/verification/internal")
@CrossOrigin(origins = "*")
public class VerificationInternalController {

    @Autowired
    private VerifierPortalService verifierPortalService;

    @Autowired
    private VerificationCaseService verificationCaseService;

    /** All verification cases for one organization (enriched). */
    @GetMapping("/organization/{organizationId}/cases")
    public ResponseEntity<List<Map<String, Object>>> getOrgCases(@PathVariable Long organizationId) {
        return ResponseEntity.ok(verifierPortalService.getCasesForOrganization(organizationId));
    }

    /** All AI extraction audits for one organization. */
    @GetMapping("/organization/{organizationId}/audits")
    public ResponseEntity<List<Map<String, Object>>> getOrgAudits(@PathVariable Long organizationId) {
        return ResponseEntity.ok(verifierPortalService.getAuditsForOrganization(organizationId));
    }

    /** Live verification counts for one organization. */
    @GetMapping("/organization/{organizationId}/counts")
    public ResponseEntity<Map<String, Object>> getOrgCounts(@PathVariable Long organizationId) {
        Map<String, Object> counts = new HashMap<>();
        counts.put("totalCases", verifierPortalService.countCases(organizationId));
        counts.put("pendingReview", verifierPortalService.countCasesByStatus(organizationId,
                com.eden.scholarship.modules.ai.dto.VerificationCaseStatus.PENDING_REVIEW));
        counts.put("approved", verifierPortalService.countCasesByStatus(organizationId,
                com.eden.scholarship.modules.ai.dto.VerificationCaseStatus.APPROVED));
        counts.put("rejected", verifierPortalService.countCasesByStatus(organizationId,
                com.eden.scholarship.modules.ai.dto.VerificationCaseStatus.REJECTED));
        counts.put("totalAudits", verifierPortalService.countAudits(organizationId));
        return ResponseEntity.ok(counts);
    }

    /** All verification cases for one organization as DTOs. */
    @GetMapping("/organization/{organizationId}/cases/dto")
    public ResponseEntity<List<VerificationCaseDTO>> getOrgCasesDto(@PathVariable Long organizationId) {
        return ResponseEntity.ok(verificationCaseService.getCasesForOrganization(organizationId));
    }
}
