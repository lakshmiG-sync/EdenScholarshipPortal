package com.eden.scholarship.modules.scholarship.dto;

import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScholarshipGovernanceStatsDTO {
    private long totalScholarships;
    private BigDecimal totalScholarshipAmount;
    private BigDecimal averageScholarshipAmount;
    private long activeScholarshipsCount;
    private long closedScholarshipsCount;
}
