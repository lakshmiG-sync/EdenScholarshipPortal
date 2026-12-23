package com.eden.scholarship.modules.organization.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "organizations", uniqueConstraints = {
    @UniqueConstraint(columnNames = "phone"),
    @UniqueConstraint(columnNames = "registration_number")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Organization {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "email")
    private String email;

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name", nullable = false)
    private String lastName;

    @Column(name = "phone")
    private String phone;

    @Column(name = "organization_name", nullable = false)
    private String organizationName;

    @Column(nullable = false)
    private String designation;

    @Column(name = "employee_id", nullable = false)
    private String employeeId;

    @Column(name = "office_address")
    private String officeAddress;

    private String state;

    private String district;

    @Column(name = "official_email")
    private String officialEmail;

    @Column(name = "official_phone")
    private String officialPhone;

    @Column(name = "organization_type")
    private String organizationType;

    @Column(name = "registration_number", unique = true)
    private String registrationNumber;

    @Column(name = "pan_number")
    private String panNumber;

    private String website;

    @Column(name = "profile_photo")
    private String profilePhoto;

    @Column(name = "verification_status")
    private String verificationStatus;

    @Column(name = "rejection_reason")
    private String rejectionReason;

    @Column(name = "tax_identifier")
    private String taxIdentifier;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.verificationStatus == null) this.verificationStatus = "PENDING";
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
