package com.eden.scholarship.modules.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateInvitationRequest {
    @NotBlank(message = "Recipient full name is required.")
    private String name;

    @NotBlank(message = "Recipient email address is required.")
    @Email(message = "Please provide a valid email address.")
    private String email;

    @NotBlank(message = "Administrative role is required.")
    private String role;

    /** Organization tenant for org-scoped member invitations (VERIFIER / TRANSACTION_MANAGER). */
    private Long organizationId;
}
