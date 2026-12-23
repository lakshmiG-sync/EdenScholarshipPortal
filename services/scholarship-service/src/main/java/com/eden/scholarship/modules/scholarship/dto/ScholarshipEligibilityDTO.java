package com.eden.scholarship.modules.scholarship.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScholarshipEligibilityDTO {
    private Long scholarshipId;
    private String scholarshipTitle;
    private String scholarshipType;
    private BigDecimal awardAmount;
    private LocalDate endDate;
    private Boolean isEligible;
    private Boolean isIdentityReadinessPassed;
    private Boolean isCriteriaPassed;
    private String lockReason;
    private List<String> missingDocuments;
    private List<String> failedCriteria;
}
