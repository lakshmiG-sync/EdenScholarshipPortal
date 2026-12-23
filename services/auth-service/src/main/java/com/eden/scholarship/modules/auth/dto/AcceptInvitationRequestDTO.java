package com.eden.scholarship.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AcceptInvitationRequestDTO {
    @NotBlank(message = "Invitation token is required")
    private String token;

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    private String phone;
    private String designation;
    private String department;
    private String employeeId;
    private String employmentDetails;

    @NotBlank(message = "Password is required")
    private String password;
}
