package com.eden.scholarship.modules.transaction.repository;

import com.eden.scholarship.modules.transaction.entity.TransactionStatus;
import com.eden.scholarship.modules.transaction.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByOrganizationIdOrderByCreatedAtDesc(Long organizationId);

    List<Transaction> findByOrganizationIdAndStatusOrderByCreatedAtDesc(Long organizationId, TransactionStatus status);

    List<Transaction> findByOrganizationIdAndBatchId(Long organizationId, Long batchId);

    List<Transaction> findAllByOrderByCreatedAtDesc();

    List<Transaction> findByStatusOrderByCreatedAtDesc(TransactionStatus status);

    long countByOrganizationId(Long organizationId);

    long countByOrganizationIdAndStatus(Long organizationId, TransactionStatus status);
}
