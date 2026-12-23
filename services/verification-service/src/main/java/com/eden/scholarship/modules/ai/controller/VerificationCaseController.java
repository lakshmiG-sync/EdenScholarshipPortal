package com.eden.scholarship.modules.ai.controller;

import com.eden.scholarship.modules.ai.dto.VerificationCaseDTO;
import com.eden.scholarship.modules.ai.dto.VerificationReviewRequest;
import com.eden.scholarship.modules.ai.service.VerifierPortalService;
import com.eden.scholarship.modules.ai.service.VerificationCaseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Admin-facing verification case management (platform governance view).
 * Reviewer identity is always taken from the JWT — never hardcoded.
 */
@RestController
@RequestMapping("/api/admin/verification-cases")
@CrossOrigin(origins = "*")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'STUDENT_ADMIN', 'ORGANIZATION_OWNER')")
public class VerificationCaseController {

    @Autowired
    private VerificationCaseService verificationCaseService;

    @Autowired
    private VerifierPortalService verifierPortalService;

    @GetMapping
    public ResponseEntity<List<VerificationCaseDTO>> getAllVerificationCases(Authentication authentication,
                                                                             @RequestHeader(value = "Authorization", required = false) String authHeader) {
        // ORGANIZATION_OWNER sees only their own organization's cases; platform admins see all.
        if (authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ORGANIZATION_OWNER"))) {
            Long orgId = verifierPortalService.resolveOrganizationId(authentication.getName(), authHeader);
            return ResponseEntity.ok(verificationCaseService.getCasesForOrganization(orgId));
        }
        return ResponseEntity.ok(verificationCaseService.getAllVerificationCases());
    }

    @GetMapping("/{id}")
    public ResponseEntity<VerificationCaseDTO> getVerificationCaseById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(verificationCaseService.getVerificationCaseById(id));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<VerificationCaseDTO> approveVerificationCase(
            Authentication authentication,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable("id") Long id,
            @RequestBody(required = false) VerificationReviewRequest request
    ) {
        String notes = request != null && request.getReviewNotes() != null ? request.getReviewNotes() : "Approved by administrator.";
        Long userId = verifierPortalService.getUserIdFromToken(authHeader);
        VerificationCaseDTO updated = verificationCaseService.approveVerificationCase(id, userId, authentication.getName(), notes);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<VerificationCaseDTO> rejectVerificationCase(
            Authentication authentication,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable("id") Long id,
            @RequestBody(required = false) VerificationReviewRequest request
    ) {
        String notes = request != null && request.getReviewNotes() != null ? request.getReviewNotes() : "Rejected by administrator.";
        Long userId = verifierPortalService.getUserIdFromToken(authHeader);
        VerificationCaseDTO updated = verificationCaseService.rejectVerificationCase(id, userId, authentication.getName(), notes);
        return ResponseEntity.ok(updated);
    }
}
