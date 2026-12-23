package com.eden.scholarship.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SendAadhaarOtpRequest {

    @NotBlank(message = "Aadhaar number is required.")
    @Pattern(regexp = "^[2-9]\\d{11}$", message = "Aadhaar number must be a valid 12-digit number.")
    private String aadhaarNumber;
}
