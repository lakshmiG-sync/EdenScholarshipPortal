package com.eden.scholarship.modules.organization.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationDocumentDTO {

    private Long id;
    private Long organizationId;
    private Long ownerMemberId;
    private String documentType;
    private String documentName;
    private String filePath;
    private Boolean isRequired;
    private Boolean isUploaded;
    private String remarks;
    private String verificationStatus;
    private Double systemVerificationScore;
    private String systemVerificationStatus;
    private String uploadedAt;
}
