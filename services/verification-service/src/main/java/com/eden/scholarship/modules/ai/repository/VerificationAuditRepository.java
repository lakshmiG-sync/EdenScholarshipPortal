package com.eden.scholarship.modules.ai.repository;

import com.eden.scholarship.modules.ai.dto.VerificationStatus;
import com.eden.scholarship.modules.ai.entity.VerificationAudit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VerificationAuditRepository extends JpaRepository<VerificationAudit, Long> {

    List<VerificationAudit> findByStudentId(Long studentId);

    List<VerificationAudit> findByDocumentId(Long documentId);

    List<VerificationAudit> findByOrganizationIdOrderByIdDesc(Long organizationId);

    Page<VerificationAudit> findByOrganizationId(Long organizationId, Pageable pageable);

    List<VerificationAudit> findByOrganizationIdAndVerificationStatusOrderByIdDesc(Long organizationId, VerificationStatus status);

    long countByOrganizationId(Long organizationId);

    long countByOrganizationIdAndVerificationStatus(Long organizationId, VerificationStatus status);
}
