package com.eden.scholarship.modules.organization.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationReviewDTO {
    private Long id;
    private String organizationName;
    private String organizationType;
    private String registrationNumber;
    private String status;
    private Integer aiVerificationScore;
    private String riskLevel;
    private String aiFindings;
    private String recommendedBy;
    private String recommendedDate;
    private String createdDate;
    private long scholarshipCount;
    private String officialEmail;
    private String officialPhone;
    private String officeAddress;
    private String panNumber;
    private String website;
    private List<UploadedDocumentDTO> documents;
    private List<TimelineEventDTO> timeline;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UploadedDocumentDTO {
        private String documentName;
        private String documentType;
        private String documentUrl;
        private String uploadDate;
        private String status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TimelineEventDTO {
        private String eventTitle;
        private String eventDescription;
        private String timestamp;
        private String actor;
        private String status;
    }
}
