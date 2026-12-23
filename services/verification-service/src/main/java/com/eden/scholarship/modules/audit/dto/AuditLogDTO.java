package com.eden.scholarship.modules.audit.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLogDTO {
    private Long id;
    private String actorEmail;
    private String action;
    private String entityType;
    private String entityId;
    private String previousStatus;
    private String newStatus;
    private String reason;
    private String timestampFormatted;
}
