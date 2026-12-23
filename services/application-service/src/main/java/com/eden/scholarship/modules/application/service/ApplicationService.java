package com.eden.scholarship.modules.application.service;

import com.eden.scholarship.client.ScholarshipClient;
import com.eden.scholarship.client.StudentClient;
import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.application.entity.ScholarshipApplication;
import com.eden.scholarship.modules.application.repository.ScholarshipApplicationRepository;
import com.eden.scholarship.dto.ScholarshipApplicationDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ApplicationService {

    @Autowired
    private ScholarshipApplicationRepository applicationRepository;

    @Autowired
    private StudentClient studentClient;

    @Autowired
    private ScholarshipClient scholarshipClient;

    @Transactional
    public ScholarshipApplicationDTO applyForScholarship(String studentEmail, Long scholarshipId) {
        Map<String, Object> student = studentClient.getStudentProfileByEmail(studentEmail);
        if (student == null || student.get("id") == null) {
            throw new ResourceNotFoundException("Student profile not found for email: " + studentEmail);
        }

        Long studentId = ((Number) student.get("id")).longValue();

        if (applicationRepository.existsByStudentIdAndScholarshipId(studentId, scholarshipId)) {
            throw new IllegalStateException("You have already applied for this scholarship.");
        }

        Map<String, Object> scholarship = scholarshipClient.getScholarship(scholarshipId);
        if (scholarship == null) {
            throw new ResourceNotFoundException("Scholarship not found with ID: " + scholarshipId);
        }

        Long organizationId = scholarship.get("organizationId") instanceof Number n ? n.longValue() : null;

        ScholarshipApplication app = ScholarshipApplication.builder()
                .studentId(studentId)
                .scholarshipId(scholarshipId)
                .organizationId(organizationId)
                .status("SUBMITTED")
                .build();

        ScholarshipApplication saved = applicationRepository.save(app);
        return mapToDTO(saved, student, scholarship);
    }

    @Transactional(readOnly = true)
    public List<ScholarshipApplicationDTO> getStudentApplications(String studentEmail) {
        Map<String, Object> student = studentClient.getStudentProfileByEmail(studentEmail);
        if (student == null || student.get("id") == null) {
            return List.of();
        }

        Long studentId = ((Number) student.get("id")).longValue();
        return applicationRepository.findByStudentId(studentId)
                .stream()
                .map(app -> {
                    Map<String, Object> scholarship = scholarshipClient.getScholarship(app.getScholarshipId());
                    return mapToDTO(app, student, scholarship);
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ScholarshipApplicationDTO getApplicationById(Long id) {
        ScholarshipApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + id));

        Map<String, Object> student = studentClient.getStudentProfile(app.getStudentId());
        Map<String, Object> scholarship = scholarshipClient.getScholarship(app.getScholarshipId());

        return mapToDTO(app, student, scholarship);
    }

    @Transactional
    public ScholarshipApplicationDTO updateApplicationStatus(Long id, String status, String remarks) {
        ScholarshipApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + id));

        app.setStatus(status.toUpperCase());
        if (remarks != null && !remarks.isBlank()) {
            app.setRemarks(remarks.trim());
        }

        ScholarshipApplication saved = applicationRepository.save(app);
        Map<String, Object> student = studentClient.getStudentProfile(saved.getStudentId());
        Map<String, Object> scholarship = scholarshipClient.getScholarship(saved.getScholarshipId());

        return mapToDTO(saved, student, scholarship);
    }

    @Transactional(readOnly = true)
    public List<ScholarshipApplicationDTO> getAllApplicationsForAdmin() {
        return applicationRepository.findAll()
                .stream()
                .map(this::mapWithLookups)
                .collect(Collectors.toList());
    }

    /**
     * Applications for one organization tenant (verifier queue / owner oversight).
     */
    @Transactional(readOnly = true)
    public List<ScholarshipApplicationDTO> getApplicationsForOrganization(Long organizationId) {
        return applicationRepository.findByOrganizationIdOrderByIdDesc(organizationId)
                .stream()
                .map(this::mapWithLookups)
                .collect(Collectors.toList());
    }

    /**
     * Applications for one organization filtered to the given statuses.
     */
    @Transactional(readOnly = true)
    public List<ScholarshipApplicationDTO> getApplicationsForOrganizationByStatus(Long organizationId, List<String> statuses) {
        return applicationRepository.findByOrganizationIdAndStatusInOrderByIdDesc(organizationId, statuses)
                .stream()
                .map(this::mapWithLookups)
                .collect(Collectors.toList());
    }

    /**
     * All applications across tenants (platform admin views / reports).
     */
    @Transactional(readOnly = true)
    public List<ScholarshipApplicationDTO> getAllApplicationsByStatus(List<String> statuses) {
        return applicationRepository.findByStatusIn(statuses)
                .stream()
                .map(this::mapWithLookups)
                .collect(Collectors.toList());
    }

    /**
     * Org-scoped status counts for dashboards and reports. Returns map of status -> count.
     */
    @Transactional(readOnly = true)
    public Map<String, Long> getStatusCountsForOrganization(Long organizationId) {
        List<String> knownStatuses = List.of("SUBMITTED", "UNDER_REVIEW", "SHORTLISTED", "APPROVED", "REJECTED", "DISBURSED");
        return knownStatuses.stream()
                .collect(Collectors.toMap(
                        s -> s,
                        s -> applicationRepository.countByOrganizationIdAndStatus(organizationId, s)
                ));
    }

    /**
     * Platform-wide status counts for admin reports.
     */
    @Transactional(readOnly = true)
    public Map<String, Long> getStatusCountsForAll() {
        List<String> knownStatuses = List.of("SUBMITTED", "UNDER_REVIEW", "SHORTLISTED", "APPROVED", "REJECTED", "DISBURSED");
        return knownStatuses.stream()
                .collect(Collectors.toMap(
                        s -> s,
                        applicationRepository::countByStatus
                ));
    }

    /** Applications for one student (student portal proxy). */
    @Transactional(readOnly = true)
    public List<ScholarshipApplicationDTO> getApplicationsForStudent(Long studentId) {
        return applicationRepository.findByStudentIdOrderByIdDesc(studentId)
                .stream()
                .map(this::mapWithLookups)
                .collect(Collectors.toList());
    }

    /** Status counts for one student (dashboard aggregates). */
    @Transactional(readOnly = true)
    public Map<String, Long> getStatusCountsForStudent(Long studentId) {
        List<String> knownStatuses = List.of("SUBMITTED", "UNDER_REVIEW", "SHORTLISTED", "APPROVED", "REJECTED", "DISBURSED");
        return knownStatuses.stream()
                .collect(Collectors.toMap(
                        s -> s,
                        s -> applicationRepository.countByStudentIdAndStatus(studentId, s)
                ));
    }

    public long getTotalApplicationCount() {
        return applicationRepository.count();
    }

    public long getApplicationCountForOrganization(Long organizationId) {
        return applicationRepository.countByOrganizationId(organizationId);
    }

    /** Applications per scholarship (funding / popularity reports). */
    public Map<Long, Long> getApplicationCountsByScholarship() {
        return applicationRepository.countGroupedByScholarshipIdRaw().stream()
                .collect(Collectors.toMap(row -> (Long) row[0], row -> (Long) row[1]));
    }

    /** Applications grouped by month (trend charts). */
    public Map<String, Long> getApplicationTrendByMonth() {
        return applicationRepository.countGroupedByMonthRaw().stream()
                .collect(Collectors.toMap(row -> (String) row[0], row -> (Long) row[1], (a, b) -> a, java.util.LinkedHashMap::new));
    }

    /** Applications grouped by month for one organization. */
    public Map<String, Long> getApplicationTrendByMonthForOrganization(Long organizationId) {
        return applicationRepository.countGroupedByMonthRawForOrganization(organizationId).stream()
                .collect(Collectors.toMap(row -> (String) row[0], row -> (Long) row[1], (a, b) -> a, java.util.LinkedHashMap::new));
    }

    private ScholarshipApplicationDTO mapWithLookups(ScholarshipApplication app) {
        Map<String, Object> student = studentClient.getStudentProfile(app.getStudentId());
        Map<String, Object> scholarship = scholarshipClient.getScholarship(app.getScholarshipId());
        return mapToDTO(app, student, scholarship);
    }

    private ScholarshipApplicationDTO mapToDTO(ScholarshipApplication app, Map<String, Object> student, Map<String, Object> scholarship) {
        String studentName = student != null ? (String.valueOf(student.getOrDefault("firstName", "")) + " " + String.valueOf(student.getOrDefault("lastName", ""))).trim() : "N/A";
        String studentEmail = student != null ? String.valueOf(student.getOrDefault("email", "N/A")) : "N/A";
        String scholarshipTitle = scholarship != null ? String.valueOf(scholarship.getOrDefault("title", "N/A")) : "N/A";
        String organizationName = scholarship != null ? String.valueOf(scholarship.getOrDefault("organizationName", "N/A")) : "N/A";

        return ScholarshipApplicationDTO.builder()
                .id(app.getId())
                .applicationNumber(app.getApplicationNumber())
                .studentId(app.getStudentId())
                .studentName(studentName)
                .studentEmail(studentEmail)
                .scholarshipId(app.getScholarshipId())
                .scholarshipTitle(scholarshipTitle)
                .organizationId(app.getOrganizationId())
                .organizationName(organizationName)
                .status(app.getStatus())
                .appliedAt(app.getAppliedAt())
                .updatedAt(app.getUpdatedAt())
                .remarks(app.getRemarks())
                .rejectionReason(app.getRejectionReason())
                .build();
    }
}
