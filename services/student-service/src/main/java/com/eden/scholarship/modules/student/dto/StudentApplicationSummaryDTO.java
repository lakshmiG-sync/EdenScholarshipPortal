package com.eden.scholarship.modules.student.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentApplicationSummaryDTO {
    private long total;
    private long shortlisted;
    private long inReview;
    private long awarded;
}
