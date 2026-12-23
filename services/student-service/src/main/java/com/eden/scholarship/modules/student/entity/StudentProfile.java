package com.eden.scholarship.modules.student.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_profiles", uniqueConstraints = {
    @UniqueConstraint(columnNames = "phone"),
    @UniqueConstraint(columnNames = "aadhaar_number")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "email")
    private String email;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    private LocalDate dob;
    private String gender;

    @Column(name = "flat_no")
    private String flatNo;

    @Column(name = "street_address")
    private String streetAddress;

    @Column(name = "pincode")
    private String pinCode;

    private String city;
    private String state;
    private String country;

    @Column(name = "phone", unique = true)
    private String phone;

    @Column(name = "alternate_phone")
    private String alternatePhone;

    @Column(name = "aadhaar_number", unique = true)
    private String aadhaarNumber;

    @Column(name = "aadhaar_verified")
    private Boolean aadhaarVerified;

    @Column(name = "profile_photo_url")
    private String profilePhotoUrl;

    @Column(name = "registration_status")
    private String registrationStatus; // DRAFT, SUBMITTED, UNDER_REVIEW, VERIFIED, REJECTED

    @Column(name = "identity_verified")
    private Boolean identityVerified;

    @Column(name = "verification_readiness_status")
    private String verificationReadinessStatus; // UNVERIFIED, PENDING_REVIEW, VERIFIED, REJECTED

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.registrationStatus == null) this.registrationStatus = "DRAFT";
        if (this.aadhaarVerified == null) this.aadhaarVerified = false;
        if (this.identityVerified == null) this.identityVerified = false;
        if (this.verificationReadinessStatus == null) this.verificationReadinessStatus = "UNVERIFIED";
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
