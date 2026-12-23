package com.eden.scholarship.modules.student.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIRecommendationDTO {
    private Long scholarshipId;
    private String scholarshipTitle;
    private String provider;
    private String awardAmount;
    private String deadline;
    private Integer matchScorePercentage;
    private String matchReason;
    private Boolean isEligible;
    private Boolean isLocked;
    private String lockReason;
}
