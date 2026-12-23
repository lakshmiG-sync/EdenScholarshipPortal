package com.eden.scholarship.modules.audit.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditGovernanceDTO {
    private Long id;
    private String eventType;
    private String category;
    private String severity;
    private String performedBy;
    private String role;
    private String action;
    private String entityType;
    private String entityId;
    private String description;
    private String ipAddress;
    private String createdAt;
}
