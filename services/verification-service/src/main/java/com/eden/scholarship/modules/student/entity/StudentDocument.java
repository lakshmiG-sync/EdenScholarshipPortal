package com.eden.scholarship.modules.student.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDocument {
    private Long id;
    private StudentProfile student;
    private String documentType;
    private String filePath;
    private String objectKey;
}
