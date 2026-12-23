package com.eden.scholarship.modules.ai.repository;

import com.eden.scholarship.modules.ai.dto.VerificationCaseStatus;
import com.eden.scholarship.modules.ai.entity.VerificationCase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VerificationCaseRepository extends JpaRepository<VerificationCase, Long> {

    List<VerificationCase> findByStatus(VerificationCaseStatus status);

    List<VerificationCase> findByOrganizationId(Long organizationId);

    List<VerificationCase> findByOrganizationIdAndStatusOrderByCreatedAtDesc(Long organizationId, VerificationCaseStatus status);

    List<VerificationCase> findByOrganizationIdOrderByCreatedAtDesc(Long organizationId);

    List<VerificationCase> findByStatusOrderByCreatedAtDesc(VerificationCaseStatus status);

    List<VerificationCase> findByStudentId(Long studentId);

    List<VerificationCase> findByApplicationId(Long applicationId);

    Optional<VerificationCase> findByDocumentId(Long documentId);

    long countByOrganizationId(Long organizationId);

    long countByOrganizationIdAndStatus(Long organizationId, VerificationCaseStatus status);
}
