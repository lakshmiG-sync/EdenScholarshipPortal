package com.eden.scholarship.modules.organization.dto;

import com.eden.scholarship.enums.OrganizationMemberRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationMemberDTO {

    private Long id;
    private Long organizationId;
    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private String designation;
    private String department;
    private String employeeId;
    private OrganizationMemberRole role;
    private String status;
    private String verificationStatus;
    private Boolean isPrimaryRepresentative;
    private String remarks;
    private String joinedAtFormatted;
}
