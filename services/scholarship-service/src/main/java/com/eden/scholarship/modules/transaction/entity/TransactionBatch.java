package com.eden.scholarship.modules.transaction.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transaction_batches", indexes = {
    @Index(name = "idx_batch_organization", columnList = "organization_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransactionBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "batch_code", nullable = false, unique = true, length = 40)
    private String batchCode; // BATCH-2026-08A

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "organization_id", nullable = false)
    private Long organizationId;

    @Column(name = "total_count", nullable = false)
    private Integer totalCount;

    @Column(name = "total_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal totalAmount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BatchStatus status; // DRAFT, PROCESSING, COMPLETED, FAILED

    @Column(name = "created_by_email", length = 150)
    private String createdByEmail;

    @Column(name = "executed_at")
    private LocalDateTime executedAt;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.status == null) this.status = BatchStatus.DRAFT;
        if (this.totalCount == null) this.totalCount = 0;
        if (this.totalAmount == null) this.totalAmount = BigDecimal.ZERO;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
