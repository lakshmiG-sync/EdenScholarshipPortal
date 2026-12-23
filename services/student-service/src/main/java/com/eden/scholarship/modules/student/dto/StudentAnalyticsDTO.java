package com.eden.scholarship.modules.student.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentAnalyticsDTO {
    private long totalStudents;
    private long verifiedCount;
    private long pendingCount;
    private BigDecimal verificationRate;
    private BigDecimal aadhaarSuccessRate;
    private List<Map<String, Object>> monthlyRegistrations;
    private Map<String, Long> statusDistribution;
}
