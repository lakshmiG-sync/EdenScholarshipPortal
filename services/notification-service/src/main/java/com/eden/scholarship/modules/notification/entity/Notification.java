package com.eden.scholarship.modules.notification.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Persistent, database-backed notification.
 * recipientEmail = null + organizationId != null means an organization-wide notice
 * visible to every member of that organization.
 */
@Entity
@Table(name = "notifications", indexes = {
        @Index(name = "idx_notif_recipient", columnList = "recipient_email"),
        @Index(name = "idx_notif_organization", columnList = "organization_id"),
        @Index(name = "idx_notif_category", columnList = "category"),
        @Index(name = "idx_notif_read", columnList = "is_read")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Recipient user email; null for organization-wide notices. */
    @Column(name = "recipient_email", length = 255)
    private String recipientEmail;

    /** Denormalized tenant for organization-wide notices and org-scoped queries. */
    @Column(name = "organization_id")
    private Long organizationId;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String message;

    /** Free-form category: VERIFICATION, TRANSACTION, APPLICATION, SYSTEM, ANNOUNCEMENT, ACCOUNT. */
    @Column(nullable = false, length = 50)
    private String category;

    /** Optional frontend route the notification links to. */
    @Column(name = "link", length = 255)
    private String link;

    /** Severity: INFO, SUCCESS, WARNING, ERROR. */
    @Column(nullable = false, length = 20)
    private String severity;

    @Column(name = "is_read", nullable = false)
    private Boolean isRead;

    @Column(name = "read_at")
    private LocalDateTime readAt;

    @Column(name = "sender_email", length = 255)
    private String senderEmail;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
        if (this.isRead == null) this.isRead = false;
        if (this.severity == null) this.severity = "INFO";
        if (this.category == null) this.category = "SYSTEM";
    }
}
