package com.eden.scholarship.modules.auth.entity;

import com.eden.scholarship.enums.InvitationStatus;
import com.eden.scholarship.enums.Role;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "admin_invitations")
public class AdminInvitation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "invited_email", nullable = false)
    private String invitedEmail;

    @Column(name = "email", nullable = true)
    private String email;

    @Column(name = "invited_name", nullable = false)
    private String invitedName;

    @Enumerated(EnumType.STRING)
    @Column(name = "invited_role", nullable = false, columnDefinition = "VARCHAR(50)")
    private Role invitedRole;

    /** Organization tenant for org-scoped member invitations (VERIFIER / TRANSACTION_MANAGER). */
    @Column(name = "organization_id")
    private Long organizationId;

    @Column(name = "token", nullable = false, unique = true)
    private String token;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private InvitationStatus status;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "accepted_at")
    private LocalDateTime acceptedAt;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Column(name = "last_sent_at")
    private LocalDateTime lastSentAt;

    @Builder.Default
    @Column(name = "resend_count", nullable = false)
    private Integer resendCount = 0;

    @Column(name = "last_activity_type")
    private String lastActivityType;

    @Column(name = "last_activity_at")
    private LocalDateTime lastActivityAt;

    @Builder.Default
    @Column(name = "accepted", nullable = true)
    private Boolean accepted = false;

    @Column(name = "created_by", nullable = true)
    private String createdBy;

    @Column(name = "updated_at", nullable = true)
    private LocalDateTime updatedAt;

    @Column(name = "invited_by_email")
    private String invitedByEmail;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (expiresAt == null) {
            expiresAt = createdAt.plusHours(72);
        }
        if (status == null) {
            status = InvitationStatus.PENDING;
        }
        if (resendCount == null) {
            resendCount = 0;
        }
        if (lastSentAt == null) {
            lastSentAt = createdAt;
        }
        if (lastActivityAt == null) {
            lastActivityAt = createdAt;
        }
        if (lastActivityType == null) {
            lastActivityType = "Invitation Sent";
        }
    }
}
