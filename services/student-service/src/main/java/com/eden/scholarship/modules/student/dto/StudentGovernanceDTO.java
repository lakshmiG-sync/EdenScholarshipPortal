package com.eden.scholarship.modules.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentGovernanceDTO {
    private Long id;
    private String name;
    private String email;
    private String verificationStatus;
    private Integer aiVerificationScore;
    private String registrationDate;
    private String phone;
    private String alternatePhone;
    private String aadhaarNumber;
    private Boolean aadhaarVerified;
    private String address;
    private String gender;
    private String dob;
    private List<VerificationHistoryItemDTO> verificationHistory;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerificationHistoryItemDTO {
        private String stage;
        private String status;
        private String remarks;
        private String timestamp;
        private String actor;
    }
}
