package com.eden.scholarship.modules.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentVerificationDTO {

    private Long id;
    private Long studentId;
    private String verificationStage;
    private String verificationType;
    private String status;
    private String remarks;
    private String verifiedBy;
    private LocalDateTime verifiedDate;
}
