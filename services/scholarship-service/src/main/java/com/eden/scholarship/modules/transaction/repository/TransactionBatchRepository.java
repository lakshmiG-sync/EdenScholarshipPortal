package com.eden.scholarship.modules.transaction.repository;

import com.eden.scholarship.modules.transaction.entity.TransactionBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionBatchRepository extends JpaRepository<TransactionBatch, Long> {

    Optional<TransactionBatch> findByBatchCode(String batchCode);

    List<TransactionBatch> findByOrganizationIdOrderByCreatedAtDesc(Long organizationId);

    List<TransactionBatch> findAllByOrderByCreatedAtDesc();
}
