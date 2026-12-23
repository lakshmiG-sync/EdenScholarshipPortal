package com.eden.scholarship.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SendOtpRequest {
    private String emailOrPhone;
    private String email;
    private String purpose; // e.g. STUDENT_REGISTRATION, ORGANIZATION_REGISTRATION, PASSWORD_RESET

    public String getTargetEmail() {
        if (email != null && !email.isBlank()) {
            return email;
        }
        return emailOrPhone;
    }
}
