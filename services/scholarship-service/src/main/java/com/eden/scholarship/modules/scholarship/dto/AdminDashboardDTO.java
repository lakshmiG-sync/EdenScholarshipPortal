package com.eden.scholarship.modules.scholarship.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminDashboardDTO {
    private long totalOrganisations;
    private long totalOrganizations;
    private long totalApplicants;
    private long totalStudents;
    private long totalApplications;
    private long annualUsers;
    private List<ApplicationTrendDTO> applicationTrend;
    private List<TopOrganizationDTO> topOrganizations;
    private List<RecentStudentDTO> recentStudents;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ApplicationTrendDTO {
        private String month;
        private long count;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TopOrganizationDTO {
        private Long id;
        private String organizationName;
        private String organizationType;
        private long applicationsCount;
        private String verificationStatus;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RecentStudentDTO {
        private Long id;
        private String name;
        private String email;
        private String status;
        private String joinedDate;
    }
}
