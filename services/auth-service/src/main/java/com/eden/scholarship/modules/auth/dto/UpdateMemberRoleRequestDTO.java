package com.eden.scholarship.modules.auth.dto;

import com.eden.scholarship.enums.OrganizationMemberRole;
import lombok.Data;

@Data
public class UpdateMemberRoleRequestDTO {
    private OrganizationMemberRole role;
    private String status; // ACTIVE, INACTIVE
}
