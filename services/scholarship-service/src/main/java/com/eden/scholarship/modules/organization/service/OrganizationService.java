package com.eden.scholarship.modules.organization.service;

import com.eden.scholarship.enums.OrganizationMemberRole;
import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.organization.dto.*;
import com.eden.scholarship.modules.organization.entity.Organization;
import com.eden.scholarship.modules.organization.entity.OrganizationDocument;
import com.eden.scholarship.modules.organization.entity.OrganizationMember;
import com.eden.scholarship.modules.organization.repository.OrganizationDocumentRepository;
import com.eden.scholarship.modules.organization.repository.OrganizationRepository;
import com.eden.scholarship.modules.scholarship.repository.ScholarshipRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Organization profile service. Replaces CommitteeService.
 */
@Service
public class OrganizationService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private OrganizationDocumentRepository organizationDocumentRepository;

    @Autowired
    private ScholarshipRepository scholarshipRepository;

    @Autowired
    private OrganizationMemberService organizationMemberService;

    public Organization getOrganizationByUserEmail(String email) {
        return organizationMemberService.getOrganizationByEmail(email);
    }

    @Transactional
    public OrganizationDetailDTO getOrganizationDetailByEmail(String email) {
        OrganizationMember member = organizationMemberService.getActiveMembershipByEmail(email);
        Organization org = member.getOrganization();
        OrganizationDetailDTO dto = mapToDetailDTO(org);
        dto.setRole(member.getRole() != null ? member.getRole().name() : "ORGANIZATION_OWNER");
        return dto;
    }

    @Transactional
    public OrganizationDashboardStatsDTO getDashboardStats(String email) {
        OrganizationMember member = organizationMemberService.getActiveMembershipByEmail(email);
        Organization org = member.getOrganization();
        Long orgId = org.getId();

        long totalSch = scholarshipRepository.countByOrganizationId(orgId);
        OrganizationDTO profileDTO = mapToProfileDTO(org);

        return OrganizationDashboardStatsDTO.builder()
                .user(profileDTO)
                .totalScholarships(totalSch)
                .draftScholarships(scholarshipRepository.countByOrganizationIdAndStatus(orgId, com.eden.scholarship.enums.ScholarshipStatus.DRAFT))
                .submittedScholarships(scholarshipRepository.countByOrganizationIdAndStatus(orgId, com.eden.scholarship.enums.ScholarshipStatus.SUBMITTED))
                .approvedScholarships(scholarshipRepository.countByOrganizationIdAndStatus(orgId, com.eden.scholarship.enums.ScholarshipStatus.APPROVED))
                .publishedScholarships(scholarshipRepository.countByOrganizationIdAndStatus(orgId, com.eden.scholarship.enums.ScholarshipStatus.PUBLISHED))
                .rejectedScholarships(scholarshipRepository.countByOrganizationIdAndStatus(orgId, com.eden.scholarship.enums.ScholarshipStatus.REJECTED))
                .closedScholarships(scholarshipRepository.countByOrganizationIdAndStatus(orgId, com.eden.scholarship.enums.ScholarshipStatus.CLOSED))
                .totalApplications(0L)
                .pendingApplications(0L)
                .underReviewApplications(0L)
                .shortlistedApplications(0L)
                .approvedApplications(0L)
                .rejectedApplications(0L)
                .disbursedApplications(0L)
                .recentScholarships(new java.util.ArrayList<>())
                .build();
    }

    @Transactional
    public OrganizationDetailDTO updateProfile(String email, OrganizationDTO dto) {
        OrganizationMember member = organizationMemberService.getActiveMembershipByEmail(email);

        if (member.getRole() != OrganizationMemberRole.ORGANIZATION_OWNER) {
            throw new AccessDeniedException("Unauthorized: Only Organization Owners can update organization profile details.");
        }

        Organization existing = member.getOrganization();

        if (dto.getFirstName() != null) existing.setFirstName(dto.getFirstName());
        if (dto.getLastName() != null) existing.setLastName(dto.getLastName());
        if (dto.getPhone() != null) existing.setPhone(dto.getPhone());
        if (dto.getOrganizationName() != null) existing.setOrganizationName(dto.getOrganizationName());
        if (dto.getDesignation() != null) existing.setDesignation(dto.getDesignation());
        if (dto.getOfficeAddress() != null) existing.setOfficeAddress(dto.getOfficeAddress());
        if (dto.getOrganizationType() != null) existing.setOrganizationType(dto.getOrganizationType());
        if (dto.getWebsite() != null) existing.setWebsite(dto.getWebsite());

        Organization saved = organizationRepository.save(existing);
        return mapToDetailDTO(saved);
    }

    private OrganizationDTO mapToProfileDTO(Organization o) {
        return OrganizationDTO.builder()
                .id(o.getId())
                .userId(o.getUserId())
                .email(o.getEmail())
                .firstName(o.getFirstName())
                .lastName(o.getLastName())
                .phone(o.getPhone())
                .organizationName(o.getOrganizationName())
                .designation(o.getDesignation())
                .employeeId(o.getEmployeeId())
                .officeAddress(o.getOfficeAddress())
                .organizationType(o.getOrganizationType())
                .registrationNumber(o.getRegistrationNumber())
                .website(o.getWebsite())
                .profilePhoto(o.getProfilePhoto())
                .verificationStatus(o.getVerificationStatus() != null ? o.getVerificationStatus() : "PENDING")
                .build();
    }

    private OrganizationDetailDTO mapToDetailDTO(Organization o) {
        String email = o.getEmail() != null ? o.getEmail() : "N/A";
        String joinedDate = o.getCreatedAt() != null ? o.getCreatedAt().format(DATE_FORMATTER) : "N/A";

        List<OrganizationDocument> docs = organizationDocumentRepository.findByOrganizationId(o.getId());
        List<OrganizationDocumentDTO> docDTOs = docs.stream().map(d ->
                OrganizationDocumentDTO.builder()
                        .id(d.getId())
                        .organizationId(o.getId())
                        .ownerMemberId(d.getOwnerMemberId())
                        .documentType(d.getDocumentType())
                        .documentName(d.getDocumentName())
                        .filePath(d.getFilePath())
                        .isRequired(d.getIsRequired())
                        .isUploaded(d.getIsUploaded())
                        .remarks(d.getRemarks())
                        .verificationStatus(d.getVerificationStatus())
                        .systemVerificationScore(d.getSystemVerificationScore())
                        .systemVerificationStatus(d.getSystemVerificationStatus())
                        .uploadedAt(d.getUploadedAt() != null ? d.getUploadedAt().format(DATE_FORMATTER) : null)
                        .build()
        ).collect(Collectors.toList());

        long verifiedDocs = docs.stream().filter(d -> "VERIFIED".equalsIgnoreCase(d.getVerificationStatus())).count();
        long pendingDocs = docs.stream().filter(d -> "PENDING".equalsIgnoreCase(d.getVerificationStatus())).count();
        long rejectedDocs = docs.stream().filter(d -> "REJECTED".equalsIgnoreCase(d.getVerificationStatus())).count();
        double percentage = docs.isEmpty() ? 0.0 : (verifiedDocs * 100.0) / docs.size();

        return OrganizationDetailDTO.builder()
                .id(o.getId())
                .userId(o.getUserId())
                .firstName(o.getFirstName())
                .lastName(o.getLastName())
                .phone(o.getPhone())
                .email(email)
                .organizationName(o.getOrganizationName())
                .designation(o.getDesignation())
                .employeeId(o.getEmployeeId())
                .officeAddress(o.getOfficeAddress())
                .state(o.getState())
                .district(o.getDistrict())
                .officialEmail(o.getOfficialEmail())
                .officialPhone(o.getOfficialPhone())
                .organizationType(o.getOrganizationType())
                .registrationNumber(o.getRegistrationNumber())
                .panNumber(o.getPanNumber())
                .website(o.getWebsite())
                .verificationStatus(o.getVerificationStatus() != null ? o.getVerificationStatus() : "PENDING")
                .accountStatus("ACTIVE")
                .joinedDate(joinedDate)
                .documents(docDTOs)
                .orgDocsVerifiedCount((int) verifiedDocs)
                .orgDocsPendingCount((int) pendingDocs)
                .orgDocsRejectedCount((int) rejectedDocs)
                .orgDocsTotalCount(docs.size())
                .orgPercentage(percentage)
                .orgApprovalEligible(verifiedDocs == docs.size() && !docs.isEmpty())
                .build();
    }
}
