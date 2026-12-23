package com.eden.scholarship.modules.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvitationSummaryDTO {
    private long totalAdmins;
    private long activeAdmins;
    private long pendingInvitations;
    private long acceptedInvitations;
    private long expiredInvitations;
    private long failedInvitations;
    private long cancelledInvitations;
}
