package com.eden.scholarship.modules.ai.service;

import com.eden.scholarship.client.NotificationClient;
import com.eden.scholarship.client.StudentClient;
import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.ai.dto.VerificationCaseDTO;
import com.eden.scholarship.modules.ai.dto.VerificationCaseStatus;
import com.eden.scholarship.modules.ai.entity.VerificationCase;
import com.eden.scholarship.modules.ai.repository.VerificationCaseRepository;
import com.eden.scholarship.modules.student.dto.StudentProfileDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class VerificationCaseService {

    private static final Logger log = LoggerFactory.getLogger(VerificationCaseService.class);

    @Autowired
    private VerificationCaseRepository verificationCaseRepository;

    @Autowired
    private StudentClient studentClient;

    @Autowired
    private NotificationClient notificationClient;

    @Transactional
    public VerificationCaseDTO createCaseForReview(Long studentId, Long documentId, Double verificationScore) {
        return createCaseForReview(studentId, documentId, verificationScore, null, null);
    }

    @Transactional
    public VerificationCaseDTO createCaseForReview(Long studentId, Long documentId, Double verificationScore,
                                                   Long organizationId, Long applicationId) {
        Optional<VerificationCase> existingOpt = verificationCaseRepository.findByDocumentId(documentId);
        VerificationCase vCase;
        if (existingOpt.isPresent()) {
            vCase = existingOpt.get();
            vCase.setVerificationScore(verificationScore);
            vCase.setStatus(VerificationCaseStatus.PENDING_REVIEW);
            if (organizationId != null) vCase.setOrganizationId(organizationId);
            if (applicationId != null) vCase.setApplicationId(applicationId);
        } else {
            vCase = VerificationCase.builder()
                    .studentId(studentId)
                    .documentId(documentId)
                    .organizationId(organizationId)
                    .applicationId(applicationId)
                    .verificationScore(verificationScore)
                    .status(VerificationCaseStatus.PENDING_REVIEW)
                    .createdAt(LocalDateTime.now())
                    .build();
        }

        vCase = verificationCaseRepository.save(vCase);
        log.info("Created VerificationCase id={} for studentId={} documentId={}", vCase.getId(), studentId, documentId);

        // Send Email Notification via notification-service REST API
        try {
            StudentProfileDTO student = studentClient.getStudentProfile(studentId);
            if (student != null && student.getEmail() != null) {
                String subject = "Eden Scholarship - Document Placed in Verification Review Queue";
                String text = String.format(
                        "Dear %s,\n\nYour uploaded document (ID: %d) requires manual verification review.\n" +
                        "Case ID: %d has been automatically queued for administrator review.\n\n" +
                        "Regards,\nEden Scholarship Governance Team",
                        student.getFirstName(), documentId, vCase.getId()
                );
                notificationClient.sendEmail(student.getEmail(), subject, text);
                log.info("Verification review queue email sent to {}", student.getEmail());
            }
        } catch (Exception e) {
            log.warn("Failed to send review queue email for case id={}: {}", vCase.getId(), e.getMessage());
        }

        return mapToDTO(vCase);
    }

    public List<VerificationCaseDTO> getAllVerificationCases() {
        return verificationCaseRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Cases for one organization tenant. When organizationId is null (platform admins),
     * returns all cases across tenants.
     */
    @Transactional(readOnly = true)
    public List<VerificationCaseDTO> getCasesForOrganization(Long organizationId) {
        List<VerificationCase> cases = organizationId == null
                ? verificationCaseRepository.findAll()
                : verificationCaseRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId);
        return cases.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Cases for one organization filtered by status (verifier queue).
     */
    @Transactional(readOnly = true)
    public List<VerificationCaseDTO> getCasesForOrganizationByStatus(Long organizationId, VerificationCaseStatus status) {
        List<VerificationCase> cases = organizationId == null
                ? verificationCaseRepository.findByStatusOrderByCreatedAtDesc(status)
                : verificationCaseRepository.findByOrganizationIdAndStatusOrderByCreatedAtDesc(organizationId, status);
        return cases.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public VerificationCaseDTO getVerificationCaseById(Long caseId) {
        VerificationCase vCase = verificationCaseRepository.findById(caseId)
                .orElseThrow(() -> new ResourceNotFoundException("VerificationCase not found with id: " + caseId));
        return mapToDTO(vCase);
    }

    @Transactional
    public VerificationCaseDTO approveVerificationCase(Long caseId, Long adminId, String reviewNotes) {
        return approveVerificationCase(caseId, adminId, null, reviewNotes);
    }

    @Transactional
    public VerificationCaseDTO approveVerificationCase(Long caseId, Long adminId, String reviewerEmail, String reviewNotes) {
        VerificationCase vCase = verificationCaseRepository.findById(caseId)
                .orElseThrow(() -> new ResourceNotFoundException("VerificationCase not found with id: " + caseId));

        vCase.setStatus(VerificationCaseStatus.APPROVED);
        vCase.setAssignedAdminId(adminId);
        if (reviewerEmail != null) vCase.setReviewedByEmail(reviewerEmail);
        vCase.setReviewNotes(reviewNotes != null ? reviewNotes : "Approved by verifier.");
        vCase.setReviewedAt(LocalDateTime.now());
        vCase = verificationCaseRepository.save(vCase);

        // Update Student Document & Profile status via REST Client
        studentClient.updateVerificationStatus(vCase.getStudentId(), true, "VERIFIED");
        log.info("Approved VerificationCase id={} -> StudentProfile id={} identityVerified set to TRUE", caseId, vCase.getStudentId());

        return mapToDTO(vCase);
    }

    @Transactional
    public VerificationCaseDTO rejectVerificationCase(Long caseId, Long adminId, String reviewNotes) {
        return rejectVerificationCase(caseId, adminId, null, reviewNotes);
    }

    @Transactional
    public VerificationCaseDTO rejectVerificationCase(Long caseId, Long adminId, String reviewerEmail, String reviewNotes) {
        VerificationCase vCase = verificationCaseRepository.findById(caseId)
                .orElseThrow(() -> new ResourceNotFoundException("VerificationCase not found with id: " + caseId));

        vCase.setStatus(VerificationCaseStatus.REJECTED);
        vCase.setAssignedAdminId(adminId);
        if (reviewerEmail != null) vCase.setReviewedByEmail(reviewerEmail);
        vCase.setReviewNotes(reviewNotes != null ? reviewNotes : "Rejected by verifier.");
        vCase.setReviewedAt(LocalDateTime.now());
        vCase = verificationCaseRepository.save(vCase);

        // Update Student Document & Profile status via REST Client
        studentClient.updateVerificationStatus(vCase.getStudentId(), false, "REJECTED");
        log.info("Rejected VerificationCase id={} -> StudentProfile id={} identityVerified set to FALSE", caseId, vCase.getStudentId());

        return mapToDTO(vCase);
    }

    private VerificationCaseDTO mapToDTO(VerificationCase entity) {
        return VerificationCaseDTO.builder()
                .id(entity.getId())
                .studentId(entity.getStudentId())
                .documentId(entity.getDocumentId())
                .organizationId(entity.getOrganizationId())
                .applicationId(entity.getApplicationId())
                .verificationScore(entity.getVerificationScore())
                .status(entity.getStatus())
                .assignedAdminId(entity.getAssignedAdminId())
                .reviewedByEmail(entity.getReviewedByEmail())
                .reviewNotes(entity.getReviewNotes())
                .reviewedAt(entity.getReviewedAt())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
