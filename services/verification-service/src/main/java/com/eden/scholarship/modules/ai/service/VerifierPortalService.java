package com.eden.scholarship.modules.ai.service;

import com.eden.scholarship.client.StudentClient;
import com.eden.scholarship.modules.ai.dto.VerificationCaseDTO;
import com.eden.scholarship.modules.ai.dto.VerificationCaseStatus;
import com.eden.scholarship.modules.ai.entity.VerificationAudit;
import com.eden.scholarship.modules.ai.entity.VerificationCase;
import com.eden.scholarship.modules.ai.repository.VerificationAuditRepository;
import com.eden.scholarship.modules.ai.repository.VerificationCaseRepository;
import com.eden.scholarship.modules.student.dto.StudentDocumentDTO;
import com.eden.scholarship.modules.student.dto.StudentProfileDTO;
import com.eden.scholarship.security.JwtTokenProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Database-backed service powering the Verifier portal.
 * Aggregates VerificationCase, VerificationAudit, StudentDocument and StudentProfile data.
 * No hardcoded or fallback business data — every number comes from the database or a live
 * inter-service call; lookups that fail surface as nulls to the caller.
 */
@Service
public class VerifierPortalService {

    private static final Logger log = LoggerFactory.getLogger(VerifierPortalService.class);

    @Autowired
    private VerificationCaseRepository verificationCaseRepository;

    @Autowired
    private VerificationAuditRepository verificationAuditRepository;

    @Autowired
    private VerificationCaseService verificationCaseService;

    @Autowired
    private StudentClient studentClient;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${services.application-service.url:http://localhost:8085}")
    private String applicationServiceUrl;

    @Value("${services.student-service.url:http://localhost:8082}")
    private String studentServiceUrl;

    @Value("${services.scholarship-service.url:http://localhost:8084}")
    private String scholarshipServiceUrl;

    /**
     * Resolve the caller's organization tenant. Prefers the JWT organizationId claim;
     * falls back to the verified organization membership directory in scholarship-service.
     */
    public Long resolveOrganizationId(String email, String bearerToken) {
        Long orgId = null;
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            try {
                orgId = jwtTokenProvider.getOrganizationIdFromToken(bearerToken.substring(7));
            } catch (Exception e) {
                log.debug("Could not read organizationId claim: {}", e.getMessage());
            }
        }
        if (orgId == null) {
            orgId = resolveOrganizationIdFromDirectory(email);
        }
        return orgId;
    }

    /** Extract the caller's userId from the bearer token (null-safe). */
    public Long getUserIdFromToken(String bearerToken) {
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            try {
                return jwtTokenProvider.getUserIdFromToken(bearerToken.substring(7));
            } catch (Exception e) {
                log.debug("Could not read userId claim: {}", e.getMessage());
            }
        }
        return null;
    }

    private Long resolveOrganizationIdFromDirectory(String email) {
        try {
            Map<String, Object> resp = restTemplate.getForObject(
                    scholarshipServiceUrl + "/api/organizations/internal/members/" + email + "/organization",
                    Map.class);
            if (resp != null && resp.get("organizationId") instanceof Number n) {
                return n.longValue();
            }
        } catch (Exception e) {
            log.warn("Organization directory lookup failed for {}: {}", email, e.getMessage());
        }
        return null;
    }

    /**
     * Verifier dashboard: live queue and outcome counts from the database.
     */
    public Map<String, Object> getDashboard(Long organizationId) {
        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("pendingReview",
                verificationCaseRepository.countByOrganizationIdAndStatus(organizationId, VerificationCaseStatus.PENDING_REVIEW));
        dashboard.put("approved",
                verificationCaseRepository.countByOrganizationIdAndStatus(organizationId, VerificationCaseStatus.APPROVED));
        dashboard.put("rejected",
                verificationCaseRepository.countByOrganizationIdAndStatus(organizationId, VerificationCaseStatus.REJECTED));
        dashboard.put("totalCases",
                verificationCaseRepository.countByOrganizationId(organizationId));
        dashboard.put("totalAudits",
                verificationAuditRepository.countByOrganizationId(organizationId));
        dashboard.put("queue", buildQueue(organizationId));
        return dashboard;
    }

    /**
     * Verifier queue: PENDING_REVIEW cases enriched with student, document and application context.
     */
    public List<Map<String, Object>> buildQueue(Long organizationId) {
        List<VerificationCase> cases = verificationCaseRepository
                .findByOrganizationIdAndStatusOrderByCreatedAtDesc(organizationId, VerificationCaseStatus.PENDING_REVIEW);
        List<Map<String, Object>> queue = new ArrayList<>();
        for (VerificationCase c : cases) {
            queue.add(enrichCase(toCaseMap(c)));
        }
        return queue;
    }

    /**
     * All cases for an org (review history / oversight views).
     */
    public List<Map<String, Object>> getCasesForOrganization(Long organizationId) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (VerificationCase c : verificationCaseRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId)) {
            result.add(enrichCase(toCaseMap(c)));
        }
        return result;
    }

    /**
     * Recent AI extraction audits for the documents review screen.
     */
    public List<Map<String, Object>> getAuditsForOrganization(Long organizationId) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (VerificationAudit a : verificationAuditRepository.findByOrganizationIdOrderByIdDesc(organizationId)) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", a.getId());
            m.put("studentId", a.getStudentId());
            m.put("documentId", a.getDocumentId());
            m.put("documentType", a.getDocumentType());
            m.put("verificationStatus", a.getVerificationStatus() != null ? a.getVerificationStatus().name() : null);
            m.put("confidenceScore", a.getConfidenceScore());
            m.put("faceMatchScore", a.getFaceMatchScore());
            m.put("faceMatched", a.getFaceMatched());
            m.put("qrDetected", a.getQrPayload() != null && !a.getQrPayload().isBlank());
            m.put("verificationNotes", a.getVerificationNotes());
            m.put("createdAt", a.getCreatedAt());

            StudentProfileDTO student = studentClient.getStudentProfile(a.getStudentId());
            if (student != null) {
                m.put("studentName", (student.getFirstName() + " " + (student.getLastName() != null ? student.getLastName() : "")).trim());
                m.put("studentEmail", student.getEmail());
            }
            result.add(m);
        }
        return result;
    }

    /**
     * Full detail for one verification case: case + latest AI audit + student + documents + application.
     */
    public Map<String, Object> getCaseDetail(Long caseId, Long organizationId) {
        VerificationCase vCase = verificationCaseRepository.findById(caseId)
                .orElseThrow(() -> new com.eden.scholarship.exception.ResourceNotFoundException(
                        "VerificationCase not found with id: " + caseId));

        enforceTenantAccess(vCase.getOrganizationId(), organizationId, caseId);

        Map<String, Object> detail = enrichCase(toCaseMap(vCase));

        // Latest AI audit for the case's document
        List<VerificationAudit> audits = verificationAuditRepository.findByDocumentId(vCase.getDocumentId());
        if (!audits.isEmpty()) {
            VerificationAudit latest = audits.get(audits.size() - 1);
            Map<String, Object> auditMap = new LinkedHashMap<>();
            auditMap.put("id", latest.getId());
            auditMap.put("documentType", latest.getDocumentType());
            auditMap.put("verificationStatus", latest.getVerificationStatus() != null ? latest.getVerificationStatus().name() : null);
            auditMap.put("confidenceScore", latest.getConfidenceScore());
            auditMap.put("faceMatchScore", latest.getFaceMatchScore());
            auditMap.put("faceMatched", latest.getFaceMatched());
            auditMap.put("qrPayload", latest.getQrPayload());
            auditMap.put("rawOcrPreview", truncate(latest.getRawOcrText(), 500));
            auditMap.put("extractedFieldsJson", latest.getExtractedFieldsJson());
            auditMap.put("verificationNotes", latest.getVerificationNotes());
            auditMap.put("createdAt", latest.getCreatedAt());
            detail.put("latestAudit", auditMap);
        }

        // All documents of the student
        List<Map<String, Object>> documents = new ArrayList<>();
        try {
            StudentDocumentDTO[] docArray = restTemplate.getForObject(
                    studentServiceUrl + "/api/student-documents/internal/student/" + vCase.getStudentId(),
                    StudentDocumentDTO[].class);
            if (docArray != null) {
                for (StudentDocumentDTO d : docArray) {
                    Map<String, Object> dm = new LinkedHashMap<>();
                    dm.put("id", d.getId());
                    dm.put("documentName", d.getDocumentName());
                    dm.put("documentType", d.getDocumentType());
                    dm.put("isUploaded", d.getIsUploaded());
                    dm.put("uploadedAt", d.getUploadedAt() != null ? d.getUploadedAt() : d.getUploadDate());
                    dm.put("objectKey", d.getObjectKey());
                    documents.add(dm);
                }
            }
        } catch (Exception e) {
            log.warn("Could not load documents for student {}: {}", vCase.getStudentId(), e.getMessage());
        }
        detail.put("documents", documents);

        return detail;
    }

    /**
     * Submit a verifier decision. Persists the real reviewer identity — never a hardcoded admin id.
     */
    @Transactional
    public VerificationCaseDTO submitDecision(Long caseId, String verifierEmail, Long verifierUserId,
                                              String decision, String remarks, Long organizationId) {
        VerificationCase vCase = verificationCaseRepository.findById(caseId)
                .orElseThrow(() -> new com.eden.scholarship.exception.ResourceNotFoundException(
                        "VerificationCase not found with id: " + caseId));

        enforceTenantAccess(vCase.getOrganizationId(), organizationId, caseId);

        String normalized = decision == null ? "" : decision.trim().toUpperCase();
        switch (normalized) {
            case "APPROVE":
            case "VERIFIED":
            case "APPROVED":
                return verificationCaseService.approveVerificationCase(caseId, verifierUserId, verifierEmail, remarks);
            case "REJECT":
            case "REJECTED":
                return verificationCaseService.rejectVerificationCase(caseId, verifierUserId, verifierEmail, remarks);
            default:
                throw new IllegalArgumentException("Unsupported decision: " + decision);
        }
    }

    /** Org-scoped case count (internal endpoints). */
    public long countCases(Long organizationId) {
        return verificationCaseRepository.countByOrganizationId(organizationId);
    }

    /** Org-scoped case count by status (internal endpoints). */
    public long countCasesByStatus(Long organizationId, VerificationCaseStatus status) {
        return verificationCaseRepository.countByOrganizationIdAndStatus(organizationId, status);
    }

    /** Org-scoped audit count (internal endpoints). */
    public long countAudits(Long organizationId) {
        return verificationAuditRepository.countByOrganizationId(organizationId);
    }

    private void enforceTenantAccess(Long caseOrgId, Long callerOrgId, Long caseId) {
        if (callerOrgId != null && caseOrgId != null && !callerOrgId.equals(caseOrgId)) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Case " + caseId + " does not belong to organization " + callerOrgId);
        }
    }

    private Map<String, Object> toCaseMap(VerificationCase c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("studentId", c.getStudentId());
        m.put("documentId", c.getDocumentId());
        m.put("applicationId", c.getApplicationId());
        m.put("organizationId", c.getOrganizationId());
        m.put("verificationScore", c.getVerificationScore());
        m.put("status", c.getStatus() != null ? c.getStatus().name() : null);
        m.put("reviewedByEmail", c.getReviewedByEmail());
        m.put("reviewNotes", c.getReviewNotes());
        m.put("reviewedAt", c.getReviewedAt());
        m.put("createdAt", c.getCreatedAt());
        return m;
    }

    private Map<String, Object> enrichCase(Map<String, Object> caseMap) {
        Long studentId = toLong(caseMap.get("studentId"));
        Long documentId = toLong(caseMap.get("documentId"));
        Long applicationId = toLong(caseMap.get("applicationId"));

        StudentProfileDTO student = studentId != null ? studentClient.getStudentProfile(studentId) : null;
        if (student != null) {
            caseMap.put("student", student);
            caseMap.put("studentName", (student.getFirstName() + " " + (student.getLastName() != null ? student.getLastName() : "")).trim());
            caseMap.put("studentEmail", student.getEmail());
        }

        if (documentId != null) {
            StudentDocumentDTO doc = studentClient.getStudentDocument(documentId);
            if (doc != null) {
                caseMap.put("documentName", doc.getDocumentName());
                caseMap.put("documentType", doc.getDocumentType());
            }
        }

        if (applicationId != null) {
            try {
                Map<String, Object> app = restTemplate.getForObject(
                        applicationServiceUrl + "/api/applications/internal/" + applicationId, Map.class);
                if (app != null) {
                    caseMap.put("applicationNumber", app.get("applicationNumber"));
                    caseMap.put("scholarshipTitle", app.get("scholarshipTitle"));
                    caseMap.put("applicationStatus", app.get("status"));
                    caseMap.put("awardAmount", app.get("awardAmount"));
                }
            } catch (Exception e) {
                log.debug("Application lookup failed for id {}: {}", applicationId, e.getMessage());
            }
        }
        return caseMap;
    }

    private Long toLong(Object o) {
        return o instanceof Number ? ((Number) o).longValue() : null;
    }

    private String truncate(String s, int max) {
        if (s == null) return null;
        return s.length() > max ? s.substring(0, max) + "..." : s;
    }
}
