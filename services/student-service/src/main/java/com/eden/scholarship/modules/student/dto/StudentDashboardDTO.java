package com.eden.scholarship.modules.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDashboardDTO {
    private StudentProfileDTO profile;
    private StudentVerificationStatusDTO verificationStatus;

    private StudentApplicationSummaryDTO applicationSummary;
    private List<ApplicationProgressDTO> applicationProgress;

    private List<Map<String, Object>> recommendedScholarships;
    private List<Map<String, Object>> recentActivity;
    private List<AIRecommendationDTO> aiRecommendations;

    private long totalApplications;
    private long shortlistedCount;
    private long inReviewCount;
    private long awardedCount;

    private long eligibleScholarshipsCount;
    private long uploadedDocumentsCount;
    private long totalRequiredDocumentsCount;
    private int profileCompletenessPercentage;

    private String currentWorkflowStage;
    private String reviewerAssigned;
    private String verifierAssigned;
    private String verificationStatusText;
    private String accountStatus;
    private Boolean emailVerified;
}
