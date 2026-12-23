package com.eden.scholarship.modules.organization.dto;

import lombok.*;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrganizationAnalyticsDTO {
    private long totalOrganizations;
    private long approvedOrganizations;
    private long pendingOrganizations;
    private long recommendedOrganizations;
    private Map<String, Long> riskDistribution;
    private Map<String, Long> organizationsByType;
    private List<Map<String, Object>> monthlyTrend;
}
