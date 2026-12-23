package com.eden.scholarship.modules.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentGovernanceStatsDTO {
    private long totalApplicants;
    private long totalVerifiedStudents;
    private long totalPendingStudents;
}
