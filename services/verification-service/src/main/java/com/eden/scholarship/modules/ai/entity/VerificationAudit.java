package com.eden.scholarship.modules.ai.entity;

import com.eden.scholarship.modules.ai.dto.VerificationStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "verification_audits")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VerificationAudit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "document_id", nullable = false)
    private Long documentId;

    /** Owning organization tenant (denormalized at audit creation for isolation). */
    @Column(name = "organization_id")
    private Long organizationId;

    @Column(name = "document_type", nullable = false)
    private String documentType;

    @Column(name = "extracted_data_json", columnDefinition = "TEXT")
    private String extractedDataJson;

    @Column(name = "raw_ocr_text", columnDefinition = "TEXT")
    private String rawOcrText;

    @Column(name = "qr_payload", columnDefinition = "TEXT")
    private String qrPayload;

    @Column(name = "extracted_fields_json", columnDefinition = "TEXT")
    private String extractedFieldsJson;

    @Column(name = "face_match_score")
    private Double faceMatchScore;

    @Column(name = "face_matched")
    private Boolean faceMatched;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", nullable = false)
    private VerificationStatus verificationStatus;

    @Column(name = "confidence_score")
    private Double confidenceScore;

    @Column(name = "verification_notes", columnDefinition = "TEXT")
    private String verificationNotes;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }
}
