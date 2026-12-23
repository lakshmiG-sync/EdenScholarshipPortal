package com.eden.scholarship.modules.scholarship.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScholarshipApplicationDTO {
    private Long id;
    private String applicationNumber;
    private Long studentId;
    private String studentName;
    private String studentEmail;
    private String studentPhone;
    private Long scholarshipId;
    private String scholarshipTitle;
    private String organizationName;
    private Long organizationId;
    private BigDecimal awardAmount;
    private String status;
    private LocalDateTime appliedAt;
    private LocalDateTime updatedAt;
    private String remarks;
    private String rejectionReason;
}
