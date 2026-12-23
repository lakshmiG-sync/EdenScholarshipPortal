package com.eden.scholarship.modules.organization.entity;

import com.eden.scholarship.enums.OrganizationMemberRole;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "organization_members", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"organization_id", "user_id"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrganizationMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private OrganizationMemberRole role;

    @Column(nullable = false, length = 50)
    private String status; // ACTIVE, INACTIVE

    @Column(name = "verification_status", length = 50)
    private String verificationStatus; // PENDING, APPROVED, REJECTED, RESUBMITTED

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    private String email;

    private String phone;

    private String designation;

    private String department;

    @Column(name = "employee_id")
    private String employeeId;

    @Column(name = "employment_details", columnDefinition = "TEXT")
    private String employmentDetails;

    @Column(name = "profile_photo_url")
    private String profilePhotoUrl;

    @Column(name = "joined_at")
    private LocalDateTime joinedAt;

    @Column(name = "is_primary_representative")
    private Boolean isPrimaryRepresentative;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.joinedAt == null) this.joinedAt = LocalDateTime.now();
        if (this.status == null) this.status = "ACTIVE";
        if (this.verificationStatus == null) this.verificationStatus = "PENDING";
        if (this.role == null) this.role = OrganizationMemberRole.ORGANIZATION_OWNER;
        if (this.isPrimaryRepresentative == null) this.isPrimaryRepresentative = false;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
