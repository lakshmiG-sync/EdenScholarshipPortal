package com.eden.scholarship.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Organization Owner registration request. Replaces the legacy CommitteeRegisterRequest.
 */
@Data
public class OrganizationRegisterRequest {

    @NotBlank(message = "Official email address is required")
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

    @Pattern(regexp = "^([6-9]\\d{9})?$", message = "Phone number must be a valid 10-digit mobile number")
    private String phone;

    @NotBlank(message = "Organization name is required")
    private String organizationName;

    @NotBlank(message = "Designation is required")
    private String designation;

    @NotBlank(message = "Employee ID is required")
    private String employeeId;

    private String officeAddress;
    private String organizationType;
    private String registrationNumber;
    private String taxIdentifier;
    private String website;

    // Synthetic Test Mode & Document Upload Fields
    private String syntheticTestCase; // NORMAL, NAME_MISMATCH, ORG_MISMATCH, EXPIRED, MISSING_DOC
    private String environment;        // PRODUCTION, TEST

    // Person Verification Document Payloads
    private String profilePhotoFileName;
    private String profilePhotoContent;

    private String governmentIdFileName;
    private String governmentIdContent;

    private String employeeIdFileName;
    private String employeeIdContent;

    private String roleProofFileName;
    private String roleProofContent;

    // Organization Verification Document Payloads
    private String registrationCertFileName;
    private String registrationCertContent;

    private String panTaxFileName;
    private String panTaxContent;

    private String addressProofFileName;
    private String addressProofContent;

    private String accreditationFileName;
    private String accreditationContent;

    // Authority Verification Document Payloads
    private String authorizationLetterFileName;
    private String authorizationLetterContent;

    private String boardResolutionFileName;
    private String boardResolutionContent;

    private String constitutionBylawsFileName;
    private String constitutionBylawsContent;

    // Financial Verification Document Payload
    private String bankProofFileName;
    private String bankProofContent;
}
