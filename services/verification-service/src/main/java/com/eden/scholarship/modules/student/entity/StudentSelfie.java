package com.eden.scholarship.modules.student.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentSelfie {
    private Long id;
    private Long studentId;
    private String bucketName;
    private String objectKey;
}
