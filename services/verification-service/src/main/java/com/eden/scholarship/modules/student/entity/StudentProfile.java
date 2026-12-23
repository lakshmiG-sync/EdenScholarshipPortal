package com.eden.scholarship.modules.student.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentProfile {
    private Long id;
    private Long userId;
    private String firstName;
    private String lastName;
    private LocalDate dob;
    private String aadhaarNumber;
    private String phone;
    private String registrationStatus;
    private boolean identityVerified;
    private String verificationReadinessStatus;
}
