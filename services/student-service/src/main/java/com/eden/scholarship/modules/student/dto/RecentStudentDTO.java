package com.eden.scholarship.modules.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecentStudentDTO {
    private Long id;
    private Long studentId;
    private String name;
    private String email;
    private String status;
    private String joinedDate;
    private String phone;
    private String city;
}
