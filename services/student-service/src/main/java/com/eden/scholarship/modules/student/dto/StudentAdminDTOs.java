package com.eden.scholarship.modules.student.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class StudentAdminDTOs {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StudentDashboardDTO {
        private long totalStudents;
        private long verifiedStudents;
        private long pendingVerification;
        private long rejectedVerification;
        private long totalApplications;
        private long approvedApplications;
        private long scholarshipBeneficiaries;
        private List<Map<String, Object>> registrationGrowth;
        private List<Map<String, Object>> verificationTrends;
        private List<Map<String, Object>> applicationTrends;
        private List<StudentSummaryDTO> recentStudents;
        private List<StudentVerificationQueueDTO> topRiskQueuePreview;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StudentSummaryDTO {
        private Long id;
        private String studentName;
        private String studentIdCode;
        private String email;
        private String maskedAadhaar;
        private String aadhaarStatus;
        private String registrationStatus;
        private int aiVerificationScore;
        private long applicationsCount;
        private String registrationDate;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StudentDirectoryDTO {
        private List<StudentSummaryDTO> students;
        private int currentPage;
        private int totalPages;
        private long totalItems;
        private int pageSize;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StudentDetailsDTO {
        private Long id;
        private String studentName;
        private String studentIdCode;
        private String email;
        private String phone;
        private String dob;
        private String gender;
        private String fullAddress;
        private String maskedAadhaar;
        private Boolean aadhaarVerified;
        private String registrationStatus;
        private int aiVerificationScore;
        private String registrationDate;
        private List<Map<String, Object>> uploadedDocuments;
        private List<Map<String, Object>> applications;
        private List<Map<String, Object>> auditTrail;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StudentVerificationQueueDTO {
        private Long id;
        private String studentName;
        private String studentIdCode;
        private String email;
        private String aadhaarStatus;
        private int aiVerificationScore;
        private String riskLevel; // LOW, MEDIUM, HIGH
        private String submittedDate;
        private Boolean aiRecommended;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ApplicationsOversightDTO {
        private long totalApplications;
        private long pendingApplications;
        private long approvedApplications;
        private long rejectedApplications;
        private double totalAwardAmount;
        private List<ApplicationSummaryDTO> applications;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ApplicationSummaryDTO {
        private Long id;
        private String applicationIdCode;
        private String studentName;
        private String scholarshipTitle;
        private String organizationName;
        private BigDecimal awardAmount;
        private String status;
        private String appliedDate;
        private String category;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StudentReportsDTO {
        private double approvalRate;
        private double rejectionRate;
        private List<Map<String, Object>> registrationTrends;
        private List<Map<String, Object>> verificationTrends;
        private List<Map<String, Object>> applicationTrends;
        private List<Map<String, Object>> scholarshipDistribution;
        private Map<String, Object> riskDistribution;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StudentNotificationDTO {
        private Long id;
        private String ticketNumber;
        private Long studentId;
        private String studentName;
        private String category;
        private String subject;
        private String message;
        private String status;
        private String governanceResponse;
        private String createdAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StudentSendNotificationRequest {
        private String studentEmail;
        private String studentName;
        private String subject;
        private String message;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StudentAdminProfileDTO {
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
        private long studentsReviewed;
        private long studentsVerified;
        private long studentsRejected;
        private long verificationActionsPerformed;
        private long notificationsSent;
        private long auditLogsViewed;
        private List<Map<String, Object>> recentActivity;
    }
}
