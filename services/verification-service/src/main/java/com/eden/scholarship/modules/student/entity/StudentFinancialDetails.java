package com.eden.scholarship.modules.student.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentFinancialDetails {
    private Long id;
    private Long studentId;
    private BigDecimal studentAnnualIncome;
}
