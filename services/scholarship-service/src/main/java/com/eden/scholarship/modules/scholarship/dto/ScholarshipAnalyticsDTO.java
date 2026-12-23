package com.eden.scholarship.modules.scholarship.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScholarshipAnalyticsDTO {
    private long totalScholarships;
    private long activeScholarships;
    private long closedScholarships;
    private BigDecimal totalScholarshipAmount;
    private List<Map<String, Object>> monthlyScholarshipTrend;
    private List<Map<String, Object>> topOrganizationsByAmount;
}
