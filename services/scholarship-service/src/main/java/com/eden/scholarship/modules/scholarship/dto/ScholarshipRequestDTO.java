package com.eden.scholarship.modules.scholarship.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScholarshipRequestDTO {
    private String title;
    private String description;
    private String scholarshipType;
    private BigDecimal awardAmount;
    private Integer numberOfAwards;
    private String eligibilityCriteria;
    private String minimumQualification;
    private String eligibleCourse;
    private String eligibleCategory;
    private BigDecimal incomeLimit;
    private Integer ageLimit;
    private Integer availableSeats;
    private LocalDate startDate;
    private LocalDate endDate;
    private String requiredDocuments;
    private String status;
}
