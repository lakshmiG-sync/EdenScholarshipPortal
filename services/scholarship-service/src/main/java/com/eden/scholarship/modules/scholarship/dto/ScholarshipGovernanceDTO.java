package com.eden.scholarship.modules.scholarship.dto;

import com.eden.scholarship.modules.organization.dto.OrganizationReviewDTO;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScholarshipGovernanceDTO {
    private Long id;
    private String title;
    private String organizationName;
    private String organizationType;
    private BigDecimal awardAmount;
    private Integer numberOfAwards;
    private BigDecimal totalAmount;
    private String status;
    private String startDate;
    private String endDate;
    private String createdDate;
    private long applicantCount;
    private long approvedApplicantCount;
    private Integer aiRiskScore;
    private String riskLevel;
    private String aiFindings;
    private List<OrganizationReviewDTO.UploadedDocumentDTO> documents;
    private List<OrganizationReviewDTO.TimelineEventDTO> timeline;
}
