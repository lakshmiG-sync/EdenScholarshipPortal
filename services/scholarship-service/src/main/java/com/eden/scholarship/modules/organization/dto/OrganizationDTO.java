package com.eden.scholarship.modules.organization.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationDTO {

    private Long id;
    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private String organizationName;
    private String designation;
    private String employeeId;
    private String officeAddress;
    private String organizationType;
    private String registrationNumber;
    private String website;
    private String profilePhoto;
    private String verificationStatus;
}
