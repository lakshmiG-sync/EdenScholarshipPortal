package com.eden.scholarship.modules.ai.entity;

import com.eden.scholarship.modules.ai.dto.VerificationCaseStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "verification_cases", indexes = {
    @Index(name = "idx_vcase_organization", columnList = "organization_id"),
    @Index(name = "idx_vcase_status", columnList = "status")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VerificationCase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "document_id", nullable = false)
    private Long documentId;

    /** Owning organization tenant (denormalized at case creation for isolation). */
    @Column(name = "organization_id")
    private Long organizationId;

    /** Linked scholarship application (denormalized at case creation). */
    @Column(name = "application_id")
    private Long applicationId;

    @Column(name = "verification_score")
    private Double verificationScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private VerificationCaseStatus status;

    @Column(name = "assigned_admin_id")
    private Long assignedAdminId;

    @Column(name = "reviewed_by_email")
    private String reviewedByEmail;

    @Column(name = "review_notes", columnDefinition = "TEXT")
    private String reviewNotes;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.status == null) {
            this.status = VerificationCaseStatus.PENDING_REVIEW;
        }
    }
}
