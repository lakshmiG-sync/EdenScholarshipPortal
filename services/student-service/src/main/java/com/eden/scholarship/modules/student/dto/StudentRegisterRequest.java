package com.eden.scholarship.modules.student.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class StudentRegisterRequest {

    @NotBlank(message = "Email address is required")
    @Email(message = "Please enter a valid email address")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters long")
    @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^()_+\\-=\\[\\]{};':\"\\\\|,.<>/?]).*$",
             message = "Password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character")
    private String password;

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    private LocalDate dob;
    private String gender;
    private String address;
    private String pinCode;
    private String city;
    private String state;
    private String country;

    @Pattern(regexp = "^([6-9]\\d{9})?$", message = "Mobile number must be a valid 10-digit mobile number starting with 6-9")
    private String mobile;

    @Pattern(regexp = "^([6-9]\\d{9})?$", message = "Alternate mobile number must be a valid 10-digit mobile number")
    private String altMobile;

    @Pattern(regexp = "^(\\d{12})?$", message = "Aadhaar number must be a 12-digit number")
    private String aadhaarNumber;

    private String higherQualification;
    private String fieldOfStudy;
    private String instituteName;
    private String enrollmentNumber;
    private String yearOfStudy;
    private String cgpaScore;
    private String supportSource;
    private BigDecimal totalFamilyIncome;
}
