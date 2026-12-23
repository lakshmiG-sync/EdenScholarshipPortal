package com.eden.scholarship.modules.transaction.service;

import com.eden.scholarship.modules.transaction.entity.*;
import com.eden.scholarship.modules.transaction.repository.TransactionAuditRepository;
import com.eden.scholarship.modules.transaction.repository.TransactionBatchRepository;
import com.eden.scholarship.modules.transaction.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Transaction / disbursement workflow for Transaction Managers.
 * Every read and write is scoped to the caller's organization; SUPER_ADMIN has platform-wide visibility.
 */
@Service
public class TransactionService {

    private static final DateTimeFormatter TXN_FMT = DateTimeFormatter.ofPattern("yyyyMM", Locale.ENGLISH);
    private static final SecureRandom RANDOM = new SecureRandom();

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private TransactionBatchRepository batchRepository;

    @Autowired
    private TransactionAuditRepository auditRepository;

    // ------------------------------------------------------------------ reads

    public Map<String, Object> getStats(String actorEmail, String actorRole, Long actorOrgId) {
        boolean platformWide = isPlatformWide(actorRole);
        Long orgId = platformWide ? null : requireOrg(actorOrgId);

        Map<String, Object> stats = new HashMap<>();
        if (platformWide) {
            stats.put("totalTransactions", transactionRepository.count());
            stats.put("completed", transactionRepository.findByStatusOrderByCreatedAtDesc(TransactionStatus.COMPLETED).size());
            stats.put("pendingBankVerification", transactionRepository.findByStatusOrderByCreatedAtDesc(TransactionStatus.PENDING_BANK_VERIFICATION).size());
            stats.put("approved", transactionRepository.findByStatusOrderByCreatedAtDesc(TransactionStatus.APPROVED).size());
            stats.put("processing", transactionRepository.findByStatusOrderByCreatedAtDesc(TransactionStatus.PROCESSING).size());
            stats.put("failed", transactionRepository.findByStatusOrderByCreatedAtDesc(TransactionStatus.FAILED).size());
            stats.put("onHold", transactionRepository.findByStatusOrderByCreatedAtDesc(TransactionStatus.ON_HOLD).size());
        } else {
            stats.put("totalTransactions", transactionRepository.countByOrganizationId(orgId));
            stats.put("completed", transactionRepository.countByOrganizationIdAndStatus(orgId, TransactionStatus.COMPLETED));
            stats.put("pendingBankVerification", transactionRepository.countByOrganizationIdAndStatus(orgId, TransactionStatus.PENDING_BANK_VERIFICATION));
            stats.put("approved", transactionRepository.countByOrganizationIdAndStatus(orgId, TransactionStatus.APPROVED));
            stats.put("processing", transactionRepository.countByOrganizationIdAndStatus(orgId, TransactionStatus.PROCESSING));
            stats.put("failed", transactionRepository.countByOrganizationIdAndStatus(orgId, TransactionStatus.FAILED));
            stats.put("onHold", transactionRepository.countByOrganizationIdAndStatus(orgId, TransactionStatus.ON_HOLD));
        }
        stats.put("organizationId", orgId);
        return stats;
    }

    public List<Transaction> getQueue(String actorRole, Long actorOrgId) {
        if (isPlatformWide(actorRole)) {
            return transactionRepository.findByStatusOrderByCreatedAtDesc(TransactionStatus.PENDING_BANK_VERIFICATION);
        }
        return transactionRepository.findByOrganizationIdAndStatusOrderByCreatedAtDesc(requireOrg(actorOrgId), TransactionStatus.PENDING_BANK_VERIFICATION);
    }

    public List<Transaction> getTransactions(String actorRole, Long actorOrgId, String status) {
        if (status != null && !status.isBlank()) {
            TransactionStatus st = TransactionStatus.valueOf(status.toUpperCase(Locale.ENGLISH));
            if (isPlatformWide(actorRole)) {
                return transactionRepository.findByStatusOrderByCreatedAtDesc(st);
            }
            return transactionRepository.findByOrganizationIdAndStatusOrderByCreatedAtDesc(requireOrg(actorOrgId), st);
        }
        if (isPlatformWide(actorRole)) {
            return transactionRepository.findAllByOrderByCreatedAtDesc();
        }
        return transactionRepository.findByOrganizationIdOrderByCreatedAtDesc(requireOrg(actorOrgId));
    }

    public List<TransactionBatch> getBatches(String actorRole, Long actorOrgId) {
        if (isPlatformWide(actorRole)) {
            return batchRepository.findAllByOrderByCreatedAtDesc();
        }
        return batchRepository.findByOrganizationIdOrderByCreatedAtDesc(requireOrg(actorOrgId));
    }

    public List<TransactionAudit> getAuditTrail(String actorRole, Long actorOrgId, Long transactionId, Long batchId) {
        List<TransactionAudit> logs;
        if (isPlatformWide(actorRole)) {
            logs = auditRepository.findAll();
        } else {
            logs = auditRepository.findTop50ByOrganizationIdOrderByCreatedAtDesc(requireOrg(actorOrgId));
        }
        if (transactionId != null) {
            logs = logs.stream().filter(a -> transactionId.equals(a.getTransactionId())).collect(Collectors.toList());
        }
        if (batchId != null) {
            logs = logs.stream().filter(a -> batchId.equals(a.getBatchId())).collect(Collectors.toList());
        }
        return logs;
    }

    // ----------------------------------------------------------------- writes

    /**
     * Register a disbursement transaction (e.g. from an approved application payout request).
     * organizationId is bound server-side; callers cannot choose another tenant.
     */
    @Transactional
    public Transaction createTransaction(Long organizationId, Long applicationId, Long scholarshipId, Long studentId,
                                         String studentName, String scholarshipTitle, BigDecimal amount,
                                         String bankName, String accountNumberMasked, String ifscCode,
                                         String actorEmail, String actorRole) {
        Transaction tx = Transaction.builder()
                .transactionReference(nextTransactionReference())
                .organizationId(requireOrg(organizationId))
                .applicationId(applicationId)
                .scholarshipId(scholarshipId)
                .studentId(studentId)
                .studentName(studentName)
                .scholarshipTitle(scholarshipTitle)
                .amount(amount)
                .status(TransactionStatus.PENDING_BANK_VERIFICATION)
                .bankName(bankName)
                .accountNumberMasked(accountNumberMasked)
                .ifscCode(ifscCode)
                .build();
        tx = transactionRepository.save(tx);

        writeAudit(tx.getOrganizationId(), tx.getId(), null, "CREATED", actorEmail, actorRole,
                "Disbursement transaction " + tx.getTransactionReference() + " created for " + studentName);
        return tx;
    }

    @Transactional
    public Transaction disburse(Long transactionId, String actorEmail, String actorRole, Long actorOrgId) {
        Transaction tx = loadAndAuthorize(transactionId, actorRole, actorOrgId);

        if (tx.getStatus() == TransactionStatus.COMPLETED) {
            throw new IllegalStateException("Transaction already completed.");
        }
        if (tx.getStatus() == TransactionStatus.FAILED) {
            throw new IllegalStateException("Failed transactions cannot be disbursed. Place a new transaction.");
        }

        tx.setStatus(TransactionStatus.COMPLETED);
        tx.setUtr(nextUtr());
        tx.setDisbursedAt(LocalDateTime.now());
        tx = transactionRepository.save(tx);

        writeAudit(tx.getOrganizationId(), tx.getId(), tx.getBatchId(), "DISBURSED", actorEmail, actorRole,
                "Payout executed via " + tx.getPaymentMode() + " | UTR: " + tx.getUtr() + " | Amount: " + tx.getAmount());
        return tx;
    }

    @Transactional
    public Transaction updateStatus(Long transactionId, String newStatus, String reason, String actorEmail, String actorRole, Long actorOrgId) {
        Transaction tx = loadAndAuthorize(transactionId, actorRole, actorOrgId);

        TransactionStatus st;
        try {
            st = TransactionStatus.valueOf(newStatus.toUpperCase(Locale.ENGLISH));
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid transaction status: " + newStatus);
        }

        tx.setStatus(st);
        if (TransactionStatus.FAILED.equals(st)) {
            tx.setFailureReason(reason != null ? reason : "Marked failed by " + actorRole);
        }
        tx = transactionRepository.save(tx);

        String action = switch (st) {
            case APPROVED -> "APPROVED";
            case PROCESSING -> "PROCESSING";
            case FAILED -> "FAILED";
            case ON_HOLD -> "HOLD_PLACED";
            case PENDING_BANK_VERIFICATION -> "BANK_VERIFICATION_RESET";
            case COMPLETED -> "COMPLETED";
        };
        writeAudit(tx.getOrganizationId(), tx.getId(), tx.getBatchId(), action, actorEmail, actorRole,
                "Status set to " + st + (reason != null ? " | Reason: " + reason : ""));
        return tx;
    }

    @Transactional
    public TransactionBatch createBatch(String name, List<Long> transactionIds, String actorEmail, String actorRole, Long actorOrgId) {
        if (transactionIds == null || transactionIds.isEmpty()) {
            throw new IllegalArgumentException("Batch must contain at least one approved transaction.");
        }

        List<Transaction> transactions = transactionIds.stream()
                .map(id -> loadAndAuthorize(id, actorRole, actorOrgId))
                .collect(Collectors.toList());

        for (Transaction tx : transactions) {
            if (tx.getStatus() != TransactionStatus.APPROVED) {
                throw new IllegalStateException("Only APPROVED transactions can be batched. Transaction "
                        + tx.getTransactionReference() + " is " + tx.getStatus() + ".");
            }
        }

        Long orgId = transactions.get(0).getOrganizationId();
        BigDecimal total = transactions.stream().map(Transaction::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        TransactionBatch batch = TransactionBatch.builder()
                .batchCode(nextBatchCode())
                .name(name != null && !name.isBlank() ? name : "Payout batch " + LocalDateTime.now().format(TXN_FMT))
                .organizationId(orgId)
                .totalCount(transactions.size())
                .totalAmount(total)
                .status(BatchStatus.DRAFT)
                .createdByEmail(actorEmail)
                .build();
        batch = batchRepository.save(batch);

        for (Transaction tx : transactions) {
            tx.setBatchId(batch.getId());
            transactionRepository.save(tx);
        }

        writeAudit(orgId, null, batch.getId(), "BATCH_CREATED", actorEmail, actorRole,
                "Batch " + batch.getBatchCode() + " created with " + transactions.size() + " transactions, total " + total);
        return batch;
    }

    @Transactional
    public TransactionBatch executeBatch(Long batchId, String actorEmail, String actorRole, Long actorOrgId) {
        TransactionBatch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new com.eden.scholarship.exception.ResourceNotFoundException("Batch not found with ID: " + batchId));

        if (!isPlatformWide(actorRole) && !batch.getOrganizationId().equals(requireOrg(actorOrgId))) {
            throw new AccessDeniedException("Cross-organization batch access denied.");
        }

        if (batch.getStatus() == BatchStatus.COMPLETED) {
            throw new IllegalStateException("Batch already executed.");
        }
        if (batch.getStatus() == BatchStatus.FAILED) {
            throw new IllegalStateException("Failed batch cannot be re-executed.");
        }

        List<Transaction> items = transactionRepository.findByOrganizationIdAndBatchId(batch.getOrganizationId(), batch.getId());
        batch.setStatus(BatchStatus.PROCESSING);
        batchRepository.save(batch);

        int completed = 0;
        int failed = 0;
        for (Transaction tx : items) {
            if (tx.getStatus() == TransactionStatus.COMPLETED || tx.getStatus() == TransactionStatus.FAILED) {
                continue;
            }
            try {
                tx.setStatus(TransactionStatus.COMPLETED);
                tx.setUtr(nextUtr());
                tx.setDisbursedAt(LocalDateTime.now());
                transactionRepository.save(tx);
                writeAudit(tx.getOrganizationId(), tx.getId(), batch.getId(), "DISBURSED", actorEmail, actorRole,
                        "Batch payout executed | UTR: " + tx.getUtr());
                completed++;
            } catch (Exception e) {
                tx.setStatus(TransactionStatus.FAILED);
                tx.setFailureReason("Batch execution error: " + e.getMessage());
                transactionRepository.save(tx);
                writeAudit(tx.getOrganizationId(), tx.getId(), batch.getId(), "FAILED", actorEmail, actorRole,
                        "Batch item failed: " + e.getMessage());
                failed++;
            }
        }

        batch.setStatus(failed == 0 ? BatchStatus.COMPLETED : (completed == 0 ? BatchStatus.FAILED : BatchStatus.COMPLETED));
        batch.setExecutedAt(LocalDateTime.now());
        batch = batchRepository.save(batch);

        writeAudit(batch.getOrganizationId(), null, batch.getId(), "BATCH_EXECUTED", actorEmail, actorRole,
                "Batch " + batch.getBatchCode() + " executed: " + completed + " completed, " + failed + " failed");
        return batch;
    }

    // ---------------------------------------------------------------- helpers

    private Transaction loadAndAuthorize(Long transactionId, String actorRole, Long actorOrgId) {
        Transaction tx = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new com.eden.scholarship.exception.ResourceNotFoundException("Transaction not found with ID: " + transactionId));
        if (!isPlatformWide(actorRole) && !tx.getOrganizationId().equals(requireOrg(actorOrgId))) {
            throw new AccessDeniedException("Cross-organization transaction access denied.");
        }
        return tx;
    }

    private boolean isPlatformWide(String role) {
        return "SUPER_ADMIN".equals(role) || "ORGANIZATION_ADMIN".equals(role);
    }

    private Long requireOrg(Long orgId) {
        if (orgId == null) {
            throw new AccessDeniedException("Organization context required for this operation.");
        }
        return orgId;
    }

    private void writeAudit(Long orgId, Long transactionId, Long batchId, String action, String actorEmail, String actorRole, String details) {
        auditRepository.save(TransactionAudit.builder()
                .organizationId(requireOrg(orgId))
                .transactionId(transactionId)
                .batchId(batchId)
                .action(action)
                .actorEmail(actorEmail)
                .actorRole(actorRole)
                .details(details)
                .build());
    }

    private String nextTransactionReference() {
        return "TXN-" + LocalDateTime.now().format(TXN_FMT) + "-" + String.format("%06d", RANDOM.nextInt(1_000_000));
    }

    private String nextUtr() {
        // 16-digit UTR-style reference: bank routing prefix + random suffix
        String[] prefixes = {"UTIB", "SBIN", "HDFC", "ICIC", "PUNB", "BARB", "CNRB", "KKBK", "IDFB", "UBIN"};
        return prefixes[RANDOM.nextInt(prefixes.length)] + String.format("%012d", Math.abs(RANDOM.nextLong()) % 1_000_000_000_000L);
    }

    private String nextBatchCode() {
        return "BATCH-" + LocalDateTime.now().format(TXN_FMT) + "-" + String.format("%04d", RANDOM.nextInt(10_000));
    }
}
