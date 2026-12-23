package com.eden.scholarship.modules.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExtractedDocumentDataDTO {
    private String fullName;
    private String dob;
    private BigDecimal annualIncome;
    private String community;
    private String aadhaarNumber;
    private String certificateNumber;
    private String documentType;
    private String rawText;
}
