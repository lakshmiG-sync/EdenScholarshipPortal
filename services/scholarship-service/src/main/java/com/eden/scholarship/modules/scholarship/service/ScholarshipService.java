package com.eden.scholarship.modules.scholarship.service;

import com.eden.scholarship.enums.ScholarshipStatus;
import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.organization.entity.Organization;
import com.eden.scholarship.modules.organization.entity.OrganizationMember;
import com.eden.scholarship.modules.organization.repository.OrganizationMemberRepository;
import com.eden.scholarship.modules.organization.repository.OrganizationRepository;
import com.eden.scholarship.modules.scholarship.dto.ScholarshipDTO;
import com.eden.scholarship.modules.scholarship.dto.ScholarshipRequestDTO;
import com.eden.scholarship.modules.scholarship.entity.Scholarship;
import com.eden.scholarship.modules.scholarship.repository.ScholarshipRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Scholarship service. Reuses the original workflow; every query is scoped to the
 * caller's organization (tenant isolation) and admin operations are platform-wide.
 */
@Service
public class ScholarshipService {

    @Autowired
    private ScholarshipRepository scholarshipRepository;

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private OrganizationMemberRepository organizationMemberRepository;

    @Autowired
    private com.eden.scholarship.modules.scholarship.service.ScholarshipEligibilityEngine scholarshipEligibilityEngine;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd MMM yyyy");

    /** Real eligibility evaluation delegated to the eligibility engine (student portal). */
    public com.eden.scholarship.modules.scholarship.dto.ScholarshipEligibilityDTO evaluateEligibilityForStudent(Long studentId, Scholarship scholarship) {
        return scholarshipEligibilityEngine.evaluate(studentId, scholarship);
    }

    @Transactional(readOnly = true)
    public List<ScholarshipDTO> getScholarshipsForOrganization(String userEmail) {
        Organization organization = getOrganizationByUserEmail(userEmail);
        return scholarshipRepository.findByOrganizationId(organization.getId())
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ScholarshipDTO getScholarshipByIdForOrganization(String userEmail, Long id) {
        Scholarship scholarship = getScholarshipAndVerifyOwnership(userEmail, id);
        return mapToDTO(scholarship);
    }

    @Transactional
    public ScholarshipDTO createScholarshipForOrganization(String userEmail, ScholarshipRequestDTO dto) {
        Organization organization = getOrganizationByUserEmail(userEmail);
        validateDates(dto.getStartDate(), dto.getEndDate());

        OrganizationMember member = organizationMemberRepository.findByEmail(userEmail).orElse(null);

        Scholarship scholarship = Scholarship.builder()
                .organization(organization)
                .createdByUserId(member != null ? member.getUserId() : null)
                .updatedByUserId(member != null ? member.getUserId() : null)
                .title(dto.getTitle())
                .description(dto.getDescription())
                .scholarshipType(dto.getScholarshipType() != null ? dto.getScholarshipType() : "General")
                .awardAmount(dto.getAwardAmount())
                .numberOfAwards(dto.getNumberOfAwards())
                .eligibilityCriteria(dto.getEligibilityCriteria())
                .minimumQualification(dto.getMinimumQualification())
                .eligibleCourse(dto.getEligibleCourse())
                .eligibleCategory(dto.getEligibleCategory())
                .incomeLimit(dto.getIncomeLimit())
                .ageLimit(dto.getAgeLimit())
                .availableSeats(dto.getAvailableSeats() != null ? dto.getAvailableSeats() : dto.getNumberOfAwards())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .requiredDocuments(dto.getRequiredDocuments())
                .status(ScholarshipStatus.DRAFT)
                .build();

        Scholarship saved = scholarshipRepository.save(scholarship);
        return mapToDTO(saved);
    }

    @Transactional
    public ScholarshipDTO updateScholarshipForOrganization(String userEmail, Long scholarshipId, ScholarshipRequestDTO dto) {
        Scholarship scholarship = getScholarshipAndVerifyOwnership(userEmail, scholarshipId);

        if (dto.getTitle() != null) scholarship.setTitle(dto.getTitle());
        if (dto.getDescription() != null) scholarship.setDescription(dto.getDescription());
        if (dto.getScholarshipType() != null) scholarship.setScholarshipType(dto.getScholarshipType());
        if (dto.getAwardAmount() != null) scholarship.setAwardAmount(dto.getAwardAmount());
        if (dto.getNumberOfAwards() != null) scholarship.setNumberOfAwards(dto.getNumberOfAwards());
        if (dto.getEligibilityCriteria() != null) scholarship.setEligibilityCriteria(dto.getEligibilityCriteria());
        if (dto.getMinimumQualification() != null) scholarship.setMinimumQualification(dto.getMinimumQualification());
        if (dto.getEligibleCourse() != null) scholarship.setEligibleCourse(dto.getEligibleCourse());
        if (dto.getEligibleCategory() != null) scholarship.setEligibleCategory(dto.getEligibleCategory());
        if (dto.getIncomeLimit() != null) scholarship.setIncomeLimit(dto.getIncomeLimit());
        if (dto.getAgeLimit() != null) scholarship.setAgeLimit(dto.getAgeLimit());
        if (dto.getAvailableSeats() != null) scholarship.setAvailableSeats(dto.getAvailableSeats());
        if (dto.getStartDate() != null) scholarship.setStartDate(dto.getStartDate());
        if (dto.getEndDate() != null) scholarship.setEndDate(dto.getEndDate());
        if (dto.getRequiredDocuments() != null) scholarship.setRequiredDocuments(dto.getRequiredDocuments());

        validateDates(scholarship.getStartDate(), scholarship.getEndDate());
        Scholarship saved = scholarshipRepository.save(scholarship);
        return mapToDTO(saved);
    }

    @Transactional
    public ScholarshipDTO submitScholarshipForOrganization(String userEmail, Long scholarshipId) {
        Scholarship scholarship = getScholarshipAndVerifyOwnership(userEmail, scholarshipId);
        scholarship.setStatus(ScholarshipStatus.SUBMITTED);
        scholarship.setSubmittedAt(LocalDateTime.now());
        Scholarship saved = scholarshipRepository.save(scholarship);
        return mapToDTO(saved);
    }

    @Transactional
    public void deleteScholarshipForOrganization(String userEmail, Long scholarshipId) {
        Scholarship scholarship = getScholarshipAndVerifyOwnership(userEmail, scholarshipId);
        scholarshipRepository.delete(scholarship);
    }

    private void validateDates(LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null && !startDate.isBefore(endDate)) {
            throw new IllegalArgumentException("Application start date must be strictly before the application end date.");
        }
    }

    @Transactional(readOnly = true)
    public List<ScholarshipDTO> getAllScholarshipsForAdmin() {
        return scholarshipRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ScholarshipDTO getScholarshipByIdForAdmin(Long id) {
        Scholarship scholarship = scholarshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scholarship not found with ID: " + id));
        return mapToDTO(scholarship);
    }

    @Transactional
    public ScholarshipDTO approveScholarshipByAdmin(Long id, String adminEmail) {
        Scholarship scholarship = scholarshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scholarship not found with ID: " + id));
        scholarship.setStatus(ScholarshipStatus.APPROVED);
        scholarship.setApprovedAt(LocalDateTime.now());
        scholarship.setRejectionReason(null);
        return mapToDTO(scholarshipRepository.save(scholarship));
    }

    @Transactional
    public ScholarshipDTO rejectScholarshipByAdmin(Long id, String reason, String adminEmail) {
        Scholarship scholarship = scholarshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scholarship not found with ID: " + id));
        scholarship.setStatus(ScholarshipStatus.REJECTED);
        scholarship.setRejectedAt(LocalDateTime.now());
        scholarship.setRejectionReason(reason != null ? reason.trim() : "Rejected by admin");
        return mapToDTO(scholarshipRepository.save(scholarship));
    }

    @Transactional
    public ScholarshipDTO publishScholarshipByAdmin(Long id, String adminEmail) {
        Scholarship scholarship = scholarshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scholarship not found with ID: " + id));
        scholarship.setStatus(ScholarshipStatus.PUBLISHED);
        return mapToDTO(scholarshipRepository.save(scholarship));
    }

    @Transactional
    public ScholarshipDTO closeScholarshipByAdmin(Long id, String adminEmail) {
        Scholarship scholarship = scholarshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scholarship not found with ID: " + id));
        scholarship.setStatus(ScholarshipStatus.CLOSED);
        return mapToDTO(scholarshipRepository.save(scholarship));
    }

    @Transactional(readOnly = true)
    public List<ScholarshipDTO> getPublishedScholarshipsForStudent() {
        LocalDate today = LocalDate.now();
        List<Scholarship> published = scholarshipRepository.findByStatus(ScholarshipStatus.PUBLISHED);

        return published.stream()
                .filter(s -> (s.getStartDate() == null || !today.isBefore(s.getStartDate())) &&
                             (s.getEndDate() == null || !today.isAfter(s.getEndDate())))
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ScholarshipDTO getPublishedScholarshipByIdForStudent(Long id) {
        Scholarship scholarship = scholarshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scholarship not found with ID: " + id));
        return mapToDTO(scholarship);
    }

    private Organization getOrganizationByUserEmail(String email) {
        OrganizationMember member = organizationMemberRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Organization member not found for email: " + email));
        return member.getOrganization();
    }

    private Scholarship getScholarshipAndVerifyOwnership(String userEmail, Long scholarshipId) {
        Scholarship scholarship = scholarshipRepository.findById(scholarshipId)
                .orElseThrow(() -> new ResourceNotFoundException("Scholarship not found with ID: " + scholarshipId));

        Organization organization = getOrganizationByUserEmail(userEmail);
        if (!scholarship.getOrganization().getId().equals(organization.getId())) {
            throw new AccessDeniedException("Cross-organization access denied for scholarship ID: " + scholarshipId);
        }

        return scholarship;
    }

    public ScholarshipDTO mapToDTO(Scholarship s) {
        Organization o = s.getOrganization();
        String orgName = o != null ? o.getOrganizationName() : "N/A";
        String createdAtFormatted = s.getCreatedAt() != null ? s.getCreatedAt().format(DATE_FORMATTER) : "N/A";

        return ScholarshipDTO.builder()
                .id(s.getId())
                .organizationId(o != null ? o.getId() : null)
                .organizationName(orgName)
                .title(s.getTitle())
                .description(s.getDescription())
                .scholarshipType(s.getScholarshipType())
                .awardAmount(s.getAwardAmount())
                .numberOfAwards(s.getNumberOfAwards())
                .eligibilityCriteria(s.getEligibilityCriteria())
                .minimumQualification(s.getMinimumQualification())
                .eligibleCourse(s.getEligibleCourse())
                .eligibleCategory(s.getEligibleCategory())
                .incomeLimit(s.getIncomeLimit())
                .ageLimit(s.getAgeLimit())
                .availableSeats(s.getAvailableSeats())
                .startDate(s.getStartDate())
                .endDate(s.getEndDate())
                .requiredDocuments(s.getRequiredDocuments())
                .status(s.getStatus() != null ? s.getStatus().name() : "DRAFT")
                .submittedAt(s.getSubmittedAt())
                .approvedAt(s.getApprovedAt())
                .rejectedAt(s.getRejectedAt())
                .rejectionReason(s.getRejectionReason())
                .createdAtFormatted(createdAtFormatted)
                .build();
    }
}
