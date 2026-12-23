package com.eden.scholarship.modules.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentFinancialDetailsDTO {

    private Long id;
    private Long studentId;
    private String fundingScenario; // SELF, PARENT, GUARDIAN, SELF_PARENT, SELF_GUARDIAN, NONE
    private String studentEmploymentStatus;
    private String studentOccupation;
    private String studentEmployer;
    private BigDecimal studentAnnualIncome;
    private String hardshipReason;

    // Computed dynamically at service layer
    private BigDecimal guardianTotalAnnualIncome;
    private BigDecimal totalFamilyIncome;
}
