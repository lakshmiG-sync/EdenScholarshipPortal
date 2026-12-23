package com.eden.scholarship.modules.auth.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AadhaarOtpResponse {
    private String message;
    private String devOtp;
    private boolean success;
}
