package com.eden.scholarship.modules.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VerificationCaseDTO {

    private Long id;
    private Long studentId;
    private Long documentId;
    private Long organizationId;
    private Long applicationId;
    private Double verificationScore;
    private VerificationCaseStatus status;
    private Long assignedAdminId;
    private String reviewedByEmail;
    private String reviewNotes;
    private LocalDateTime reviewedAt;
    private LocalDateTime createdAt;
}
