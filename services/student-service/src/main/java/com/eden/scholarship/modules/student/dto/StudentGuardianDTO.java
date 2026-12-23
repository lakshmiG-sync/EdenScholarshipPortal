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
public class StudentGuardianDTO {

    private Long id;
    private Long studentId;
    private String name;
    private String relationship;
    private String occupation;
    private String employer;
    private BigDecimal annualIncome;
    private String phone;
    private String email;
    private String address;
    private String supportingDocuments;
}
