package com.eden.scholarship.modules.student.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplicationProgressDTO {
    private String status;
    private long count;
}
