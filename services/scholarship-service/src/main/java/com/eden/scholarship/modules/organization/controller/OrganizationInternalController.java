package com.eden.scholarship.modules.organization.controller;

import com.eden.scholarship.modules.organization.entity.Organization;
import com.eden.scholarship.modules.organization.entity.OrganizationDocument;
import com.eden.scholarship.modules.organization.entity.OrganizationMember;
import com.eden.scholarship.modules.organization.repository.OrganizationDocumentRepository;
import com.eden.scholarship.modules.organization.repository.OrganizationMemberRepository;
import com.eden.scholarship.modules.organization.repository.OrganizationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Internal inter-service endpoints for organization lifecycle.
 * Called by auth-service during Organization Owner registration.
 */
@RestController
@RequestMapping("/api/organizations/internal")
@CrossOrigin(origins = "*")
public class OrganizationInternalController {

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private OrganizationMemberRepository organizationMemberRepository;

    @Autowired
    private OrganizationDocumentRepository organizationDocumentRepository;

    /**
     * Create the Organization + owner membership at registration time.
     * Returns the generated organizationId so auth-service can persist it on the user.
     */
    @PostMapping("/init")
    @Transactional
    public ResponseEntity<Map<String, Object>> initOrganizationInternal(@RequestBody Map<String, Object> body) {
        Long userId = Long.valueOf(body.get("userId").toString());
        String email = (String) body.get("email");
        String orgName = (String) body.get("organizationName");
        String orgType = (String) body.get("organizationType");
        String regNum = (String) body.get("registrationNumber");
        String taxId = (String) body.get("taxIdentifier");
        String website = (String) body.get("website");
        String designation = (String) body.get("designation");
        String employeeId = (String) body.get("employeeId");
        String officeAddress = (String) body.get("officeAddress");
        String firstName = (String) body.get("firstName");
        String lastName = (String) body.get("lastName");
        String phone = (String) body.get("phone");
        String profilePhoto = (String) body.get("profilePhotoFileName");

        Organization org = organizationRepository.findByEmail(email)
                .orElse(Organization.builder()
                        .userId(userId)
                        .email(email)
                        .build());

        org.setUserId(userId);
        org.setEmail(email);
        org.setOfficialEmail(email);
        org.setFirstName(firstName != null ? firstName : "Owner");
        org.setLastName(lastName != null ? lastName : "");
        org.setPhone(phone);
        org.setOrganizationName(orgName != null ? orgName : "Organization");
        org.setOrganizationType(orgType != null ? orgType : "Educational Trust");
        org.setRegistrationNumber(regNum != null ? regNum : "REG-" + userId);
        org.setPanNumber(taxId);
        org.setWebsite(website);
        org.setDesignation(designation != null ? designation : "Founder");
        org.setEmployeeId(employeeId != null ? employeeId : "EMP-" + userId);
        org.setOfficeAddress(officeAddress);
        org.setProfilePhoto(profilePhoto != null ? profilePhoto : "profile_photo.jpg");
        org.setVerificationStatus("PENDING");

        org = organizationRepository.save(org);

        // Owner membership for the registering user
        if (!organizationMemberRepository.existsByOrganizationIdAndUserId(org.getId(), userId)) {
            OrganizationMember owner = OrganizationMember.builder()
                    .organization(org)
                    .userId(userId)
                    .role(com.eden.scholarship.enums.OrganizationMemberRole.ORGANIZATION_OWNER)
                    .status("ACTIVE")
                    .verificationStatus("APPROVED")
                    .isPrimaryRepresentative(true)
                    .email(email)
                    .firstName(firstName != null ? firstName : "Owner")
                    .lastName(lastName != null ? lastName : "")
                    .designation(org.getDesignation())
                    .employeeId(org.getEmployeeId())
                    .joinedAt(LocalDateTime.now())
                    .build();
            organizationMemberRepository.save(owner);
        }

        // Auto-save attached registration documents
        saveDocIfPresent(org, "PROFILE_PHOTO", (String) body.get("profilePhotoFileName"), "Profile Photo", true);
        saveDocIfPresent(org, "GOVERNMENT_ID", (String) body.get("governmentIdFileName"), "Government ID Card", false);
        saveDocIfPresent(org, "EMPLOYEE_ID", (String) body.get("employeeIdFileName"), "Employee ID Card", false);
        saveDocIfPresent(org, "ROLE_PROOF", (String) body.get("roleProofFileName"), "Proof of Current Position", true);
        saveDocIfPresent(org, "ORGANIZATION_REGISTRATION_CERTIFICATE", (String) body.get("registrationCertFileName"), "Organization Registration Certificate", true);
        saveDocIfPresent(org, "PAN_TAX_DOCUMENT", (String) body.get("panTaxFileName"), "Organization PAN / Tax Document", false);
        saveDocIfPresent(org, "ADDRESS_PROOF", (String) body.get("addressProofFileName"), "Official Office Address Proof", false);
        saveDocIfPresent(org, "ACCREDITATION_CERTIFICATE", (String) body.get("accreditationFileName"), "Accreditation Certificate", false);
        saveDocIfPresent(org, "AUTHORIZATION_LETTER", (String) body.get("authorizationLetterFileName"), "Official Authorization Letter", true);
        saveDocIfPresent(org, "BOARD_RESOLUTION", (String) body.get("boardResolutionFileName"), "Board Resolution", false);
        saveDocIfPresent(org, "CONSTITUTION_BYLAWS", (String) body.get("constitutionBylawsFileName"), "Organization Constitution / Bylaws", false);
        saveDocIfPresent(org, "BANK_ACCOUNT_PROOF", (String) body.get("bankProofFileName"), "Organization Bank Account Proof", false);

        Map<String, Object> resp = new HashMap<>();
        resp.put("organizationId", org.getId());
        resp.put("organizationName", org.getOrganizationName());
        return ResponseEntity.ok(resp);
    }

    /** Approved organizations for the student trusted-boards directory. */
    @GetMapping("/verified")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getVerifiedOrganizations() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Organization o : organizationRepository.findByVerificationStatusIgnoreCase("APPROVED")) {
            result.add(publicProfile(o));
        }
        return ResponseEntity.ok(result);
    }

    /** One organization public profile. */
    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getOrganizationPublic(@PathVariable("id") Long id) {
        return organizationRepository.findById(id)
                .map(o -> ResponseEntity.ok(publicProfile(o)))
                .orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> publicProfile(Organization o) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", o.getId());
        m.put("organizationName", o.getOrganizationName());
        m.put("name", o.getOrganizationName());
        m.put("registrationNumber", o.getRegistrationNumber());
        m.put("email", o.getOfficialEmail() != null ? o.getOfficialEmail() : o.getEmail());
        m.put("phone", o.getOfficialPhone() != null ? o.getOfficialPhone() : o.getPhone());
        m.put("location", o.getOfficeAddress());
        m.put("organizationType", o.getOrganizationType());
        m.put("category", o.getOrganizationType());
        m.put("verificationStatus", o.getVerificationStatus());
        m.put("verified", "APPROVED".equalsIgnoreCase(o.getVerificationStatus()));
        m.put("website", o.getWebsite());
        m.put("profilePhoto", o.getProfilePhoto());
        return m;
    }

    /**
     * Resolve a member's organization tenant by email. Used by verification-service,
     * transaction flows and the owner portal to scope queries.
     */
    @GetMapping("/members/{email}/organization")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getMemberOrganization(@PathVariable("email") String email) {
        return organizationMemberRepository.findByEmailIgnoreCase(email)
                .filter(m -> m.getOrganization() != null)
                .map(m -> {
                    Map<String, Object> resp = new HashMap<>();
                    resp.put("organizationId", m.getOrganization().getId());
                    resp.put("organizationName", m.getOrganization().getOrganizationName());
                    resp.put("role", m.getRole() != null ? m.getRole().name() : null);
                    resp.put("verificationStatus", m.getVerificationStatus());
                    return ResponseEntity.ok(resp);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private void saveDocIfPresent(Organization org, String type, String fileName, String name, boolean required) {
        if (fileName == null || fileName.isBlank()) return;

        OrganizationDocument doc = OrganizationDocument.builder()
                .organization(org)
                .documentType(type)
                .documentName(name)
                .filePath("uploads/organizations/" + org.getId() + "/" + fileName)
                .isRequired(required)
                .isUploaded(true)
                .verificationStatus("PENDING")
                .build();

        organizationDocumentRepository.save(doc);
    }
}
