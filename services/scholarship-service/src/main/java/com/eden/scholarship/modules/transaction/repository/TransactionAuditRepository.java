package com.eden.scholarship.modules.transaction.repository;

import com.eden.scholarship.modules.transaction.entity.TransactionAudit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionAuditRepository extends JpaRepository<TransactionAudit, Long> {

    List<TransactionAudit> findByOrganizationIdOrderByCreatedAtDesc(Long organizationId);

    List<TransactionAudit> findByTransactionIdOrderByCreatedAtDesc(Long transactionId);

    List<TransactionAudit> findByBatchIdOrderByCreatedAtDesc(Long batchId);

    List<TransactionAudit> findTop50ByOrganizationIdOrderByCreatedAtDesc(Long organizationId);
}
