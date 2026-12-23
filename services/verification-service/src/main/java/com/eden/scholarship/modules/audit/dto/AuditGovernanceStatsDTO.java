package com.eden.scholarship.modules.audit.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditGovernanceStatsDTO {
    private long totalEvents;
    private long loginEvents;
    private long governanceActions;
    private long securityAlerts;
    private long failedLogins;
    private long criticalEvents;
    private long complianceViolations;
    private long activeAdministrators;
}
