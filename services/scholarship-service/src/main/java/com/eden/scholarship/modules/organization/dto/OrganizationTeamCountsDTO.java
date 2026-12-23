package com.eden.scholarship.modules.organization.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationTeamCountsDTO {
    private long ownersCount;
    private long verifiersCount;
    private long transactionManagersCount;
    private long totalMembersCount;
    private long pendingInvitationsCount;
}
