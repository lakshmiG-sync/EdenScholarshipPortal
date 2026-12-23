package com.eden.scholarship.modules.ai.controller;

import com.eden.scholarship.modules.ai.dto.VerificationCaseDTO;
import com.eden.scholarship.modules.ai.service.VerifierPortalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Verifier portal API (organization-scoped). Backs the /verifier/* frontend routes.
 * Roles: VERIFIER (own org), ORGANIZATION_OWNER and platform admins (oversight reads).
 */
@RestController
@RequestMapping("/api/verifier")
@CrossOrigin(origins = "*")
public class VerifierController {

    @Autowired
    private VerifierPortalService verifierPortalService;

    /** Verifier dashboard: live counts + top of queue. */
    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('VERIFIER','ORGANIZATION_OWNER','SUPER_ADMIN','STUDENT_ADMIN')")
    public ResponseEntity<Map<String, Object>> dashboard(Authentication authentication,
                                                         @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long orgId = verifierPortalService.resolveOrganizationId(authentication.getName(), authHeader);
        return ResponseEntity.ok(verifierPortalService.getDashboard(orgId));
    }

    /** Verifier queue: pending cases for the caller's organization. */
    @GetMapping("/queue")
    @PreAuthorize("hasAnyRole('VERIFIER','ORGANIZATION_OWNER','SUPER_ADMIN','STUDENT_ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> queue(Authentication authentication,
                                                           @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long orgId = verifierPortalService.resolveOrganizationId(authentication.getName(), authHeader);
        return ResponseEntity.ok(verifierPortalService.buildQueue(orgId));
    }

    /** AI extraction audit trail for the documents review screen. */
    @GetMapping("/documents")
    @PreAuthorize("hasAnyRole('VERIFIER','ORGANIZATION_OWNER','SUPER_ADMIN','STUDENT_ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> documents(Authentication authentication,
                                                               @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long orgId = verifierPortalService.resolveOrganizationId(authentication.getName(), authHeader);
        return ResponseEntity.ok(verifierPortalService.getAuditsForOrganization(orgId));
    }

    /** All verification cases (review history) for the caller's organization. */
    @GetMapping("/cases")
    @PreAuthorize("hasAnyRole('VERIFIER','ORGANIZATION_OWNER','SUPER_ADMIN','STUDENT_ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> cases(Authentication authentication,
                                                           @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long orgId = verifierPortalService.resolveOrganizationId(authentication.getName(), authHeader);
        return ResponseEntity.ok(verifierPortalService.getCasesForOrganization(orgId));
    }

    /** Case detail for the review modal. */
    @GetMapping("/cases/{id}")
    @PreAuthorize("hasAnyRole('VERIFIER','ORGANIZATION_OWNER','SUPER_ADMIN','STUDENT_ADMIN')")
    public ResponseEntity<Map<String, Object>> caseDetail(@PathVariable("id") Long id,
                                                          Authentication authentication,
                                                          @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long orgId = verifierPortalService.resolveOrganizationId(authentication.getName(), authHeader);
        return ResponseEntity.ok(verifierPortalService.getCaseDetail(id, orgId));
    }

    /** Submit a verification decision (APPROVE / REJECT). */
    @PostMapping("/cases/{id}/decision")
    @PreAuthorize("hasAnyRole('VERIFIER','ORGANIZATION_OWNER','SUPER_ADMIN','STUDENT_ADMIN')")
    public ResponseEntity<VerificationCaseDTO> submitDecision(@PathVariable("id") Long id,
                                                              Authentication authentication,
                                                              @RequestHeader(value = "Authorization", required = false) String authHeader,
                                                              @RequestBody Map<String, Object> body) {
        Long orgId = verifierPortalService.resolveOrganizationId(authentication.getName(), authHeader);
        String decision = body.get("decision") != null ? body.get("decision").toString() : null;
        String remarks = body.get("remarks") != null ? body.get("remarks").toString()
                : body.get("reviewNotes") != null ? body.get("reviewNotes").toString() : null;
        Long userId = verifierPortalService.getUserIdFromToken(authHeader);
        return ResponseEntity.ok(verifierPortalService.submitDecision(id, authentication.getName(), userId, decision, remarks, orgId));
    }

    /** Legacy decision path kept for existing frontend calls (/verifier/verify/{id}). */
    @PostMapping("/verify/{id}")
    @PreAuthorize("hasAnyRole('VERIFIER','ORGANIZATION_OWNER','SUPER_ADMIN','STUDENT_ADMIN')")
    public ResponseEntity<VerificationCaseDTO> legacyVerify(@PathVariable("id") Long id,
                                                            Authentication authentication,
                                                            @RequestHeader(value = "Authorization", required = false) String authHeader,
                                                            @RequestBody Map<String, Object> body) {
        Long orgId = verifierPortalService.resolveOrganizationId(authentication.getName(), authHeader);
        String decision = body.get("decision") != null ? body.get("decision").toString() : "APPROVE";
        String remarks = body.get("remarks") != null ? body.get("remarks").toString() : null;
        Long userId = verifierPortalService.getUserIdFromToken(authHeader);
        return ResponseEntity.ok(verifierPortalService.submitDecision(id, authentication.getName(), userId, decision, remarks, orgId));
    }
}
