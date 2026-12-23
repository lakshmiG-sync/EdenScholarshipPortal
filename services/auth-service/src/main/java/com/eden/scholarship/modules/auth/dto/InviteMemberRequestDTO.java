package com.eden.scholarship.modules.auth.dto;

import com.eden.scholarship.enums.OrganizationMemberRole;
import lombok.Data;

@Data
public class InviteMemberRequestDTO {
    private String email;
    private OrganizationMemberRole role;
}
