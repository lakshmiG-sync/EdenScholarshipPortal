package com.eden.scholarship.modules.transaction.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions", indexes = {
    @Index(name = "idx_tx_organization", columnList = "organization_id"),
    @Index(name = "idx_tx_status", columnList = "status")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "transaction_reference", nullable = false, unique = true, length = 50)
    private String transactionReference; // TXN-2026-000001

    @Column(name = "organization_id", nullable = false)
    private Long organizationId;

    @Column(name = "application_id")
    private Long applicationId;

    @Column(name = "scholarship_id")
    private Long scholarshipId;

    @Column(name = "student_id")
    private Long studentId;

    @Column(name = "student_name", nullable = false, length = 150)
    private String studentName;

    @Column(name = "scholarship_title", length = 200)
    private String scholarshipTitle;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private TransactionStatus status; // PENDING_BANK_VERIFICATION, APPROVED, PROCESSING, COMPLETED, FAILED, ON_HOLD

    @Column(name = "bank_name", length = 100)
    private String bankName;

    @Column(name = "account_number_masked", length = 20)
    private String accountNumberMasked; // e.g. ****1029

    @Column(name = "ifsc_code", length = 15)
    private String ifscCode;

    @Column(name = "utr", length = 30)
    private String utr; // Unique Transaction Reference from the payment gateway

    @Column(name = "payment_mode", length = 20)
    private String paymentMode; // NEFT, IMPS, RTGS

    @Column(name = "failure_reason", length = 300)
    private String failureReason;

    @Column(name = "batch_id")
    private Long batchId;

    @Column(name = "disbursed_at")
    private LocalDateTime disbursedAt;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.status == null) this.status = TransactionStatus.PENDING_BANK_VERIFICATION;
        if (this.paymentMode == null) this.paymentMode = "NEFT";
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
