package com.eden.scholarship.modules.organization.dto;

import lombok.Data;

@Data
public class UpdateStatusRequest {
    private String status;
    private String remarks;
    private String reason;

    public String getEffectiveReason() {
        if (reason != null && !reason.isBlank()) {
            return reason;
        }
        return remarks;
    }
}
