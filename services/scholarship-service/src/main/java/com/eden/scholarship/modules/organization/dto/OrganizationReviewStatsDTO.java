package com.eden.scholarship.modules.organization.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationReviewStatsDTO {
    private long totalOrganizations;
    private long verifiedOrganizations;
    private long pendingOrganizations;
    private long recommendedForReview;
}
