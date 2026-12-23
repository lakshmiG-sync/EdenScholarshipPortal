package com.eden.scholarship.modules.organization.dto;

import com.eden.scholarship.modules.scholarship.dto.ScholarshipDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationDashboardStatsDTO {

    private OrganizationDTO user;

    private long totalScholarships;
    private long draftScholarships;
    private long submittedScholarships;
    private long approvedScholarships;
    private long publishedScholarships;
    private long rejectedScholarships;
    private long closedScholarships;

    private long totalApplications;
    private long pendingApplications;
    private long underReviewApplications;
    private long shortlistedApplications;
    private long approvedApplications;
    private long rejectedApplications;
    private long disbursedApplications;

    private BigDecimal totalAwardedAmount;

    private List<ScholarshipDTO> recentScholarships;
}
