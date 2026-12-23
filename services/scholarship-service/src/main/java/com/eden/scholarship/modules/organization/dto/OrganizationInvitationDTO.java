package com.eden.scholarship.modules.organization.dto;

import com.eden.scholarship.enums.OrganizationMemberRole;
import com.eden.scholarship.enums.InvitationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationInvitationDTO {

    private Long id;
    private Long organizationId;
    private String organizationName;
    private String invitedEmail;
    private OrganizationMemberRole role;
    private String invitationToken;
    private InvitationStatus status;
    private String invitedByEmail;
    private String expiresAtFormatted;
    private String createdAtFormatted;
}
