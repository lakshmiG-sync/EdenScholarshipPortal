package com.eden.scholarship.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VerifyOtpRequest {
    private String emailOrPhone;
    private String email;
    private String purpose; // e.g. STUDENT_REGISTRATION, ORGANIZATION_REGISTRATION, PASSWORD_RESET

    @NotBlank(message = "OTP verification code is required")
    private String otp;

    public String getTargetEmail() {
        if (email != null && !email.isBlank()) {
            return email;
        }
        return emailOrPhone;
    }
}
