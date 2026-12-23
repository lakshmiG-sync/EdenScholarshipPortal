package com.eden.scholarship.modules.scholarship.entity;

import com.eden.scholarship.enums.ScholarshipStatus;
import com.eden.scholarship.modules.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "scholarships")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Scholarship {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @Column(name = "created_by_user_id")
    private Long createdByUserId;

    @Column(name = "updated_by_user_id")
    private Long updatedByUserId;

    @Column(name = "submitted_by_user_id")
    private Long submittedByUserId;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "scholarship_type")
    private String scholarshipType;

    @Column(name = "award_amount", nullable = false)
    private BigDecimal awardAmount;

    @Column(name = "number_of_awards")
    private Integer numberOfAwards;

    @Column(name = "eligibility_criteria", columnDefinition = "TEXT")
    private String eligibilityCriteria;

    @Column(name = "minimum_qualification")
    private String minimumQualification;

    @Column(name = "eligible_course")
    private String eligibleCourse;

    @Column(name = "eligible_category")
    private String eligibleCategory;

    @Column(name = "income_limit")
    private BigDecimal incomeLimit;

    @Column(name = "age_limit")
    private Integer ageLimit;

    @Column(name = "available_seats")
    private Integer availableSeats;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "required_documents", columnDefinition = "TEXT")
    private String requiredDocuments;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private ScholarshipStatus status;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Column(name = "approved_at")
    private LocalDateTime approvedAt;

    @Column(name = "rejected_at")
    private LocalDateTime rejectedAt;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.status == null) this.status = ScholarshipStatus.DRAFT;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
