package com.eden.scholarship.modules.transaction.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "transaction_audits", indexes = {
    @Index(name = "idx_txaudit_organization", columnList = "organization_id"),
    @Index(name = "idx_txaudit_transaction", columnList = "transaction_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransactionAudit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "organization_id", nullable = false)
    private Long organizationId;

    @Column(name = "transaction_id")
    private Long transactionId;

    @Column(name = "batch_id")
    private Long batchId;

    @Column(nullable = false, length = 60)
    private String action; // CREATED, BANK_VERIFIED, APPROVED, DISBURSED, FAILED, BATCH_CREATED, BATCH_EXECUTED, HOLD_PLACED, HOLD_RELEASED

    @Column(name = "actor_email", nullable = false, length = 150)
    private String actorEmail;

    @Column(name = "actor_role", nullable = false, length = 50)
    private String actorRole;

    @Column(columnDefinition = "TEXT")
    private String details;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
