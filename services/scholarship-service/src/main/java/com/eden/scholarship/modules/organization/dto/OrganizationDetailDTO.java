package com.eden.scholarship.modules.organization.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationDetailDTO {
    private Long id;
    private Long userId;
    private String firstName;
    private String lastName;
    private String phone;
    private String email;
    private String organizationName;
    private String designation;
    private String employeeId;
    private String officeAddress;
    private String state;
    private String district;
    private String officialEmail;
    private String officialPhone;
    private String organizationType;
    private String registrationNumber;
    private String panNumber;
    private String website;
    private String verificationStatus;
    private String accountStatus;
    private String role;
    private String joinedDate;
    private String remarks;
    private List<OrganizationDocumentDTO> documents;
    private List<OrganizationMemberDTO> members;

    // System Verification Scorecard & Approval Eligibility
    private Double overallSystemVerificationScore;
    private int docsSubmittedCount;
    private int docsSystemCheckedCount;
    private String systemVerificationStatus;
    private int orgDocsVerifiedCount;
    private int orgDocsPendingCount;
    private int orgDocsRejectedCount;
    private int orgDocsTotalCount;
    private double orgPercentage;
    private boolean orgApprovalEligible;
    private String unverifiedOrgDocsReason;
}
