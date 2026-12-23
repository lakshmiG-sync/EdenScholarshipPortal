package com.eden.scholarship.modules.student.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentProfileDTO {

    private Long id;
    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private LocalDate dob;
    private String gender;
    private String flatNo;
    private String streetAddress;
    private String pinCode;
    private String city;
    private String state;
    private String country;
    private String phone;
    private String alternatePhone;
    private String aadhaarNumber;
    private Boolean aadhaarVerified;
    private String profilePhotoUrl;
    private String registrationStatus;
    private java.time.LocalDateTime createdAt;
    private java.time.LocalDateTime updatedAt;
}
