package com.eden.scholarship.modules.organization.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class OrganizationAdminDTOs {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrgAdminDashboardStatsDTO {
        private long totalOrganizations;
        private long pendingVerification;
        private long underReviewOrganizations;
        private long verifiedOrganizations;
        private long rejectedOrganizations;
        private long totalScholarships;
        private long totalApplications;
        private List<OrgDirectorySummaryDTO> recentOrganizations;
        private List<OrgVerificationQueueDTO> topRiskQueuePreview;
        private GrowthAnalyticsDTO growthAnalytics;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class GrowthAnalyticsDTO {
        private List<Map<String, Object>> organizationRegistrations;
        private List<Map<String, Object>> scholarshipGrowth;
        private List<Map<String, Object>> applicationGrowth;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrgDirectorySummaryDTO {
        private Long id;
        private String organizationName;
        private String registrationNumber;
        private String contactEmail;
        private String contactPhone;
        private String verificationStatus;
        private Integer aiVerificationScore;
        private String riskLevel;
        private String createdDate;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrgDirectoryResponseDTO {
        private List<OrgDirectorySummaryDTO> organizations;
        private int currentPage;
        private int totalPages;
        private long totalItems;
        private int pageSize;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrgVerificationQueueDTO {
        private Long id;
        private String organizationName;
        private String registrationNumber;
        private Integer aiVerificationScore;
        private String riskLevel;
        private Boolean aiRecommended;
        private String submittedDate;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrgScholarshipsOverviewDTO {
        private long totalScholarships;
        private long activeScholarships;
        private long closedScholarships;
        private double totalScholarshipAmount;
        private List<ScholarshipSummaryDTO> scholarships;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ScholarshipSummaryDTO {
        private Long id;
        private String scholarshipName;
        private String organizationName;
        private BigDecimal amount;
        private String status;
        private long applicantCount;
        private String createdDate;
        private String description;
        private String category;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class GovernanceReportsDTO {
        private double approvalRate;
        private double rejectionRate;
        private List<Map<String, Object>> verificationTrends;
        private List<Map<String, Object>> organizationGrowth;
        private List<Map<String, Object>> scholarshipTrends;
        private List<Map<String, Object>> applicationTrends;
        private Map<String, Object> riskDistribution;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrgIssueDTO {
        private Long id;
        private String ticketNumber;
        private Long organizationId;
        private String organizationName;
        private String category;
        private String subject;
        private String description;
        private String status;
        private String governanceResponse;
        private String createdAt;
        private String updatedAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrgIssueActionRequest {
        private String organizationName;
        private String subject;
        private String action;
        private String responseMessage;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RequestInfoDTO {
        private String message;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrgAdminProfileDTO {
        private String name;
        private String email;
        private String phone;
        private String role;
        private String status;
        private String lastLogin;
        private String createdDate;
        private String themePreference;
        private Boolean emailNotifications;
        private Boolean systemNotifications;
        private long organizationsReviewed;
        private long organizationsApproved;
        private long organizationsRejected;
        private long verificationActionsPerformed;
        private long notificationsSent;
        private long auditLogsViewed;
        private List<Map<String, Object>> recentActivity;
    }
}
