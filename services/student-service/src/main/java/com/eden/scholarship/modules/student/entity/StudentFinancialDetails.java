package com.eden.scholarship.modules.student.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_financial_details")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentFinancialDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false, unique = true)
    private StudentProfile student;

    @Column(name = "funding_scenario", nullable = false)
    private String fundingScenario; // SELF, PARENT, GUARDIAN, SELF_PARENT, SELF_GUARDIAN, NONE

    @Column(name = "student_employment_status")
    private String studentEmploymentStatus;

    @Column(name = "student_occupation")
    private String studentOccupation;

    @Column(name = "student_employer")
    private String studentEmployer;

    @Column(name = "student_annual_income")
    private BigDecimal studentAnnualIncome;

    @Column(name = "hardship_reason")
    private String hardshipReason;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.fundingScenario == null) this.fundingScenario = "NONE";
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
