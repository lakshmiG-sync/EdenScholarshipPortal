package com.eden.scholarship.modules.audit.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecentActivityDTO {
    private String title;
    private String description;
    private LocalDateTime timestamp;
    private String eventType; // REGISTRATION, DOCUMENT, VERIFICATION, APPLICATION
    private String iconType;
}
