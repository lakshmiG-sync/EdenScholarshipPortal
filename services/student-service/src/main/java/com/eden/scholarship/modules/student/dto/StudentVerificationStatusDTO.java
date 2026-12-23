package com.eden.scholarship.modules.student.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentVerificationStatusDTO {
    private Long studentId;
    private Boolean personalDetailsCompleted;
    private Boolean aadhaarVerified;
    private Boolean emailVerified;
    private Boolean loginAllowed;

    private String liveSelfieStatus;          // "NOT_SUBMITTED", "SUBMITTED", "VERIFIED", "REJECTED"
    private String faceVerificationStatus;    // "NOT_COMPLETED", "VERIFIED", "FAILED", "PENDING_REVIEW"
    private Boolean faceVerified;
    private Double faceMatchScore;

    private String documentsStatus;           // "NOT_SUBMITTED", "SUBMITTED", "VERIFIED", "REVIEW_REQUIRED", "REJECTED"
    private String documentVerificationStatus; // "NOT_COMPLETED", "VERIFIED", "REVIEW_REQUIRED", "REJECTED"
    
    private String financialDetailsStatus;    // "NOT_SUBMITTED", "COMPLETED"
    private String financialVerificationStatus; // "NOT_SUBMITTED", "NOT_AVAILABLE", "PENDING", "VERIFIED"

    private String verificationCaseStatus;    // "NONE", "PENDING_REVIEW", "APPROVED", "REJECTED"
    private Boolean identityReadiness;
    private String readinessStatus;          // "NOT_READY", "PENDING_REVIEW", "VERIFIED", "REJECTED"

    private String websiteAccessStatus;      // "Available" or "Restricted"
    private String accessStatusMessage;      // Explanatory message for student access and application locks
    private Boolean scholarshipApplicationLocked; // true/false
    private Boolean hasScholarshipApplication;   // true/false
    private String scholarshipApplicationStatus; // "NOT_SUBMITTED", etc.
    private String verificationNotes;
}
