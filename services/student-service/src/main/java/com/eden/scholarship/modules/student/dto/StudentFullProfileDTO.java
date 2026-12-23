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
public class StudentFullProfileDTO {
    private StudentProfileDTO profile;
    private String accountStatus;
    private Boolean emailVerified;
    private List<StudentEducationDTO> educationList;
    private List<StudentGuardianDTO> guardianList;
    private StudentFinancialDetailsDTO financialDetails;
    private List<StudentDocumentDTO> documentList;
    private List<StudentVerificationDTO> verificationList;
}
