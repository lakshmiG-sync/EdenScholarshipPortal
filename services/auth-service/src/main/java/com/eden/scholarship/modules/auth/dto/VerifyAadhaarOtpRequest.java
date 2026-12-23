package com.eden.scholarship.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VerifyAadhaarOtpRequest {

    @NotBlank(message = "Aadhaar number is required.")
    @Pattern(regexp = "^[2-9]\\d{11}$", message = "Aadhaar number must be a valid 12-digit number.")
    private String aadhaarNumber;

    @NotBlank(message = "Verification code is required.")
    @Pattern(regexp = "^\\d{6}$", message = "Verification code must be 6 digits.")
    private String otp;
}
