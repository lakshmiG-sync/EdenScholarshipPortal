package com.eden.scholarship.modules.organization.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Organization-level verification document (replaces CommitteeDocument + CommitteeMemberDocument).
 * The {@code ownerId} column links person-verification documents to the owning member,
 * preserving the legacy member-document capability in a single architecture.
 */
@Entity
@Table(name = "organization_documents")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrganizationDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @Column(name = "owner_member_id")
    private Long ownerMemberId;

    @Column(name = "document_type", nullable = false)
    private String documentType; // PROFILE_PHOTO, GOVERNMENT_ID, ORGANIZATION_REGISTRATION_CERTIFICATE, AUTHORIZATION_LETTER, BANK_ACCOUNT_PROOF, CUSTOM

    @Column(name = "document_name", nullable = false)
    private String documentName;

    @Column(name = "file_path", nullable = false, length = 500)
    private String filePath;

    @Column(name = "is_required")
    private Boolean isRequired;

    @Column(name = "is_uploaded")
    private Boolean isUploaded;

    private String remarks;

    @Column(name = "verification_status")
    private String verificationStatus; // PENDING, VERIFIED, REJECTED

    @Column(name = "verified_by")
    private String verifiedBy;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @Column(name = "rejection_reason", length = 1000)
    private String rejectionReason;

    @Column(name = "system_verification_score")
    private Double systemVerificationScore;

    @Column(name = "system_verification_status")
    private String systemVerificationStatus;

    @Column(name = "system_verified_at")
    private LocalDateTime systemVerifiedAt;

    @Column(name = "uploaded_at", updatable = false)
    private LocalDateTime uploadedAt;

    @PrePersist
    protected void onCreate() {
        this.uploadedAt = LocalDateTime.now();
        if (this.isRequired == null) this.isRequired = false;
        if (this.isUploaded == null) this.isUploaded = true;
        if (this.verificationStatus == null) this.verificationStatus = "PENDING";
    }
}
