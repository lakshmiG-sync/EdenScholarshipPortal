package com.eden.scholarship.modules.application.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "scholarship_applications", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"student_id", "scholarship_id"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScholarshipApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "application_number", nullable = false, unique = true, length = 100)
    private String applicationNumber;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "scholarship_id", nullable = false)
    private Long scholarshipId;

    /** Owning organization tenant (denormalized from the scholarship at application time). */
    @Column(name = "organization_id")
    private Long organizationId;

    @Column(nullable = false, length = 50)
    private String status; // SUBMITTED, UNDER_REVIEW, SHORTLISTED, APPROVED, REJECTED, DISBURSED

    @Column(name = "applied_at")
    private LocalDateTime appliedAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @PrePersist
    protected void onCreate() {
        this.appliedAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.status == null) this.status = "SUBMITTED";
        if (this.applicationNumber == null) {
            this.applicationNumber = "APP-" + System.currentTimeMillis();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
