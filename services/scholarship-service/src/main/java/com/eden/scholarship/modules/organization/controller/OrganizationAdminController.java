package com.eden.scholarship.modules.organization.controller;

import com.eden.scholarship.client.ApplicationClient;
import com.eden.scholarship.enums.ScholarshipStatus;
import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.organization.dto.OrganizationAdminDTOs;
import com.eden.scholarship.modules.organization.entity.OrganizationIssue;
import com.eden.scholarship.modules.organization.repository.OrganizationIssueRepository;
import com.eden.scholarship.modules.organization.repository.OrganizationRepository;
import com.eden.scholarship.modules.scholarship.entity.Scholarship;
import com.eden.scholarship.modules.scholarship.repository.ScholarshipRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * ORGANIZATION_ADMIN governance portal. All statistics are computed from the
 * organization + scholarship tables and real application-service aggregates.
 */
@RestController
@RequestMapping("/api/admin/org-governance")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ORGANIZATION_ADMIN') or hasRole('SUPER_ADMIN')")
public class OrganizationAdminController {

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private ScholarshipRepository scholarshipRepository;

    @Autowired
    private OrganizationIssueRepository organizationIssueRepository;

    @Autowired
    private ApplicationClient applicationClient;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd MMM yyyy");

    @GetMapping("/dashboard")
    public ResponseEntity<OrganizationAdminDTOs.OrgAdminDashboardStatsDTO> getDashboardStats() {
        List<com.eden.scholarship.modules.organization.entity.Organization> orgs = organizationRepository.findAll();

        long totalOrgs = orgs.size();
        long pending = orgs.stream().filter(o -> "PENDING".equalsIgnoreCase(status(o))).count();
        long underReview = orgs.stream().filter(o -> "REQUIRES_INFO".equalsIgnoreCase(status(o)) || "UNDER_REVIEW".equalsIgnoreCase(status(o))).count();
        long verified = orgs.stream().filter(o -> "APPROVED".equalsIgnoreCase(status(o)) || "VERIFIED".equalsIgnoreCase(status(o))).count();
        long rejected = orgs.stream().filter(o -> "REJECTED".equalsIgnoreCase(status(o))).count();
        long totalScholarships = scholarshipRepository.count();

        // Real registration recency windows from the database
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        long regs7d = organizationRepository.countByCreatedAtAfter(now.minusDays(7));
        long regs30d = organizationRepository.countByCreatedAtAfter(now.minusDays(30));
        long sch7d = scholarshipRepository.countByCreatedAtAfter(now.minusDays(7));
        long sch30d = scholarshipRepository.countByCreatedAtAfter(now.minusDays(30));

        Map<String, Object> totalStats = applicationClient.getApplicationStats();
        long totalApplications = toLong(totalStats.get("total"));
        long apps7d = toLong(totalStats.get("last7Days"));
        long apps30d = toLong(totalStats.get("last30Days"));

        List<OrganizationAdminDTOs.OrgDirectorySummaryDTO> recentOrgs = orgs.stream()
                .sorted(Comparator.comparing(com.eden.scholarship.modules.organization.entity.Organization::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .map(this::mapToSummaryDTO)
                .collect(Collectors.toList());

        OrganizationAdminDTOs.GrowthAnalyticsDTO growth = OrganizationAdminDTOs.GrowthAnalyticsDTO.builder()
                .organizationRegistrations(List.of(
                        Map.of("period", "7 Days", "count", regs7d),
                        Map.of("period", "30 Days", "count", regs30d)
                ))
                .scholarshipGrowth(List.of(
                        Map.of("period", "7 Days", "count", sch7d),
                        Map.of("period", "30 Days", "count", sch30d)
                ))
                .applicationGrowth(List.of(
                        Map.of("period", "7 Days", "count", apps7d),
                        Map.of("period", "30 Days", "count", apps30d)
                ))
                .build();

        OrganizationAdminDTOs.OrgAdminDashboardStatsDTO dto = OrganizationAdminDTOs.OrgAdminDashboardStatsDTO.builder()
                .totalOrganizations(totalOrgs)
                .pendingVerification(pending)
                .underReviewOrganizations(underReview)
                .verifiedOrganizations(verified)
                .rejectedOrganizations(rejected)
                .totalScholarships(totalScholarships)
                .totalApplications(totalApplications)
                .recentOrganizations(recentOrgs)
                .topRiskQueuePreview(pendingOrganizations(orgs))
                .growthAnalytics(growth)
                .build();

        return ResponseEntity.ok(dto);
    }

    @GetMapping("/organizations")
    public ResponseEntity<OrganizationAdminDTOs.OrgDirectoryResponseDTO> getOrganizationDirectory(
            @RequestParam(required = false, defaultValue = "") String query,
            @RequestParam(required = false, defaultValue = "ALL") String filter,
            @RequestParam(required = false, defaultValue = "1") int page,
            @RequestParam(required = false, defaultValue = "5") int size
    ) {
        List<com.eden.scholarship.modules.organization.entity.Organization> orgs = organizationRepository.findAll();
        String q = query.trim().toLowerCase();

        List<OrganizationAdminDTOs.OrgDirectorySummaryDTO> filtered = orgs.stream()
                .filter(o -> {
                    if (q.isEmpty()) return true;
                    String name = o.getOrganizationName() != null ? o.getOrganizationName().toLowerCase() : "";
                    String reg = o.getRegistrationNumber() != null ? o.getRegistrationNumber().toLowerCase() : "";
                    String email = o.getOfficialEmail() != null ? o.getOfficialEmail().toLowerCase() : "";
                    return name.contains(q) || reg.contains(q) || email.contains(q);
                })
                .filter(o -> {
                    if ("ALL".equalsIgnoreCase(filter)) return true;
                    String status = status(o);
                    if ("APPROVED".equalsIgnoreCase(filter)) return "APPROVED".equalsIgnoreCase(status) || "VERIFIED".equalsIgnoreCase(status);
                    return status.equalsIgnoreCase(filter);
                })
                .map(this::mapToSummaryDTO)
                .collect(Collectors.toList());

        int totalItems = filtered.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / size));
        int fromIndex = Math.min((page - 1) * size, totalItems);
        int toIndex = Math.min(fromIndex + size, totalItems);

        OrganizationAdminDTOs.OrgDirectoryResponseDTO resp = OrganizationAdminDTOs.OrgDirectoryResponseDTO.builder()
                .organizations(filtered.subList(fromIndex, toIndex))
                .currentPage(page)
                .totalPages(totalPages)
                .totalItems(totalItems)
                .pageSize(size)
                .build();

        return ResponseEntity.ok(resp);
    }

    @GetMapping("/verification")
    public ResponseEntity<List<OrganizationAdminDTOs.OrgVerificationQueueDTO>> getVerificationQueue() {
        return ResponseEntity.ok(pendingOrganizations(organizationRepository.findAll()));
    }

    @PostMapping("/verification/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveOrganization(@PathVariable Long id) {
        com.eden.scholarship.modules.organization.entity.Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with ID: " + id));

        org.setVerificationStatus("APPROVED");
        organizationRepository.save(org);

        return ResponseEntity.ok(Map.of("message", "Organization approved successfully", "id", id));
    }

    @PostMapping("/verification/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectOrganization(@PathVariable Long id) {
        com.eden.scholarship.modules.organization.entity.Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with ID: " + id));

        org.setVerificationStatus("REJECTED");
        organizationRepository.save(org);

        return ResponseEntity.ok(Map.of("message", "Organization rejected successfully", "id", id));
    }

    @GetMapping("/scholarships")
    public ResponseEntity<OrganizationAdminDTOs.OrgScholarshipsOverviewDTO> getScholarshipsOverview() {
        List<Scholarship> scholarships = scholarshipRepository.findAll();
        long total = scholarships.size();
        long active = scholarships.stream().filter(s -> s.getStatus() == ScholarshipStatus.PUBLISHED).count();
        long closed = scholarships.stream().filter(s -> s.getStatus() == ScholarshipStatus.CLOSED).count();
        double totalAmount = scholarships.stream().mapToDouble(s -> s.getAwardAmount() != null ? s.getAwardAmount().doubleValue() : 0.0).sum();

        // Real per-scholarship applicant counts from application-service
        Map<String, Object> totalStats = applicationClient.getApplicationStats();
        Map<String, Object> perScholarship = totalStats.get("perScholarshipCounts") instanceof Map
                ? (Map<String, Object>) totalStats.get("perScholarshipCounts") : Collections.emptyMap();

        List<OrganizationAdminDTOs.ScholarshipSummaryDTO> dtos = scholarships.stream().map(s -> OrganizationAdminDTOs.ScholarshipSummaryDTO.builder()
                .id(s.getId())
                .scholarshipName(s.getTitle())
                .organizationName(s.getOrganization() != null ? s.getOrganization().getOrganizationName() : "Organization")
                .amount(s.getAwardAmount())
                .status(s.getStatus() != null ? s.getStatus().name() : "DRAFT")
                .applicantCount(toLong(perScholarship.get(String.valueOf(s.getId()))))
                .createdDate(s.getCreatedAt() != null ? s.getCreatedAt().format(DATE_FORMATTER) : "N/A")
                .description(s.getDescription())
                .category(s.getScholarshipType())
                .build()).collect(Collectors.toList());

        return ResponseEntity.ok(OrganizationAdminDTOs.OrgScholarshipsOverviewDTO.builder()
                .totalScholarships(total)
                .activeScholarships(active)
                .closedScholarships(closed)
                .totalScholarshipAmount(totalAmount)
                .scholarships(dtos)
                .build());
    }

    private List<OrganizationAdminDTOs.OrgVerificationQueueDTO> pendingOrganizations(List<com.eden.scholarship.modules.organization.entity.Organization> orgs) {
        return orgs.stream()
                .filter(o -> {
                    String status = status(o);
                    return status == null || "PENDING".equalsIgnoreCase(status) || "REQUIRES_INFO".equalsIgnoreCase(status) || "UNDER_REVIEW".equalsIgnoreCase(status);
                })
                .map(this::mapToQueueDTO)
                .collect(Collectors.toList());
    }

    private OrganizationAdminDTOs.OrgDirectorySummaryDTO mapToSummaryDTO(com.eden.scholarship.modules.organization.entity.Organization o) {
        String created = o.getCreatedAt() != null ? o.getCreatedAt().format(DATE_FORMATTER) : "N/A";
        String phone = o.getOfficialPhone() != null ? o.getOfficialPhone() : o.getPhone();

        return OrganizationAdminDTOs.OrgDirectorySummaryDTO.builder()
                .id(o.getId())
                .organizationName(o.getOrganizationName())
                .registrationNumber(o.getRegistrationNumber())
                .contactEmail(o.getOfficialEmail())
                .contactPhone(phone)
                .verificationStatus(status(o))
                .createdDate(created)
                .build();
    }

    private OrganizationAdminDTOs.OrgVerificationQueueDTO mapToQueueDTO(com.eden.scholarship.modules.organization.entity.Organization o) {
        String submittedDate = o.getCreatedAt() != null ? o.getCreatedAt().format(DATE_FORMATTER) : "Recently";
        return OrganizationAdminDTOs.OrgVerificationQueueDTO.builder()
                .id(o.getId())
                .organizationName(o.getOrganizationName())
                .registrationNumber(o.getRegistrationNumber())
                .aiRecommended(false)
                .submittedDate(submittedDate)
                .build();
    }

    @GetMapping("/reports")
    public ResponseEntity<OrganizationAdminDTOs.GovernanceReportsDTO> getGovernanceReports() {
        List<com.eden.scholarship.modules.organization.entity.Organization> orgs = organizationRepository.findAll();
        long total = orgs.size();
        long approved = orgs.stream().filter(o -> "APPROVED".equalsIgnoreCase(status(o)) || "VERIFIED".equalsIgnoreCase(status(o))).count();
        long rejected = orgs.stream().filter(o -> "REJECTED".equalsIgnoreCase(status(o))).count();

        double approvalRate = total > 0 ? (double) approved / total * 100.0 : 0.0;
        double rejectionRate = total > 0 ? (double) rejected / total * 100.0 : 0.0;

        // Real monthly organization registration counts from the database
        java.time.LocalDate today = java.time.LocalDate.now();
        List<Map<String, Object>> orgGrowth = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            java.time.YearMonth month = java.time.YearMonth.from(today.minusMonths(i));
            long count = organizationRepository.countByCreatedAtAfter(month.atDay(1).atStartOfDay());
            orgGrowth.add(Map.of("month", month.getMonth().name().substring(0, 3), "count", count));
        }

        Map<String, Object> riskDistribution = Map.of(
                "pending", organizationRepository.countByVerificationStatusIgnoreCase("PENDING"),
                "approved", approved,
                "rejected", rejected
        );

        OrganizationAdminDTOs.GovernanceReportsDTO reports = OrganizationAdminDTOs.GovernanceReportsDTO.builder()
                .approvalRate(Math.round(approvalRate * 10.0) / 10.0)
                .rejectionRate(Math.round(rejectionRate * 10.0) / 10.0)
                .organizationGrowth(orgGrowth)
                .scholarshipTrends(scholarshipMonthlyTrends())
                .riskDistribution(riskDistribution)
                .build();

        return ResponseEntity.ok(reports);
    }

    private List<Map<String, Object>> scholarshipMonthlyTrends() {
        java.time.LocalDate today = java.time.LocalDate.now();
        List<Map<String, Object>> trends = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            java.time.YearMonth month = java.time.YearMonth.from(today.minusMonths(i));
            long count = scholarshipRepository.countByCreatedAtAfter(month.atDay(1).atStartOfDay());
            trends.add(Map.of("month", month.getMonth().name().substring(0, 3), "count", count));
        }
        return trends;
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<OrganizationAdminDTOs.OrgIssueDTO>> getNotifications(
            @RequestParam(required = false, defaultValue = "") String query,
            @RequestParam(required = false, defaultValue = "ALL") String view
    ) {
        List<OrganizationIssue> issues = organizationIssueRepository.findAll();
        String q = query.trim().toLowerCase();

        List<OrganizationAdminDTOs.OrgIssueDTO> dtos = issues.stream()
                .filter(i -> {
                    if (q.isEmpty()) return true;
                    String org = i.getOrganizationName() != null ? i.getOrganizationName().toLowerCase() : "";
                    String subj = i.getSubject() != null ? i.getSubject().toLowerCase() : "";
                    return org.contains(q) || subj.contains(q);
                })
                .filter(i -> {
                    if ("ALL".equalsIgnoreCase(view)) return true;
                    String status = i.getStatus() != null ? i.getStatus() : "PENDING";
                    return status.equalsIgnoreCase(view);
                })
                .map(this::mapIssueDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    private OrganizationAdminDTOs.OrgIssueDTO mapIssueDTO(OrganizationIssue i) {
        return OrganizationAdminDTOs.OrgIssueDTO.builder()
                .id(i.getId())
                .ticketNumber("TKT-" + (1000 + i.getId()))
                .organizationId(i.getOrganizationId())
                .organizationName(i.getOrganizationName() != null ? i.getOrganizationName() : "Organization")
                .category(i.getCategory() != null ? i.getCategory() : "GOVERNANCE")
                .subject(i.getSubject())
                .description(i.getDescription())
                .status(i.getStatus() != null ? i.getStatus() : "SENT")
                .governanceResponse(i.getGovernanceResponse())
                .createdAt(i.getCreatedAt() != null ? i.getCreatedAt().format(DATE_FORMATTER) : "Recently")
                .updatedAt(i.getUpdatedAt() != null ? i.getUpdatedAt().format(DATE_FORMATTER) : "Recently")
                .build();
    }

    @PostMapping("/notifications/send")
    public ResponseEntity<Map<String, Object>> sendNotification(@RequestBody OrganizationAdminDTOs.OrgIssueActionRequest req) {
        OrganizationIssue issue = OrganizationIssue.builder()
                .organizationName(req.getOrganizationName())
                .subject(req.getSubject())
                .description(req.getResponseMessage())
                .category("GOVERNANCE_NOTICE")
                .status("SENT")
                .governanceResponse(req.getResponseMessage())
                .build();

        organizationIssueRepository.save(issue);

        return ResponseEntity.ok(Map.of("message", "Notification sent successfully", "success", true));
    }

    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getProfile(java.security.Principal principal) {
        String email = principal != null ? principal.getName() : "admin@eden.org";
        List<com.eden.scholarship.modules.organization.entity.Organization> orgs = organizationRepository.findAll();

        long reviewed = orgs.stream().filter(o -> !"PENDING".equalsIgnoreCase(status(o))).count();
        long approved = orgs.stream().filter(o -> "APPROVED".equalsIgnoreCase(status(o)) || "VERIFIED".equalsIgnoreCase(status(o))).count();
        long rejected = orgs.stream().filter(o -> "REJECTED".equalsIgnoreCase(status(o))).count();

        Map<String, Object> profile = new HashMap<>();
        profile.put("email", email);
        profile.put("role", "ORGANIZATION_ADMIN");
        profile.put("organizationsReviewed", reviewed);
        profile.put("organizationsApproved", approved);
        profile.put("organizationsRejected", rejected);
        profile.put("verificationActionsPerformed", reviewed);
        profile.put("notificationsSent", organizationIssueRepository.count());
        return ResponseEntity.ok(profile);
    }

    @GetMapping("/organizations/{id}")
    public ResponseEntity<Map<String, Object>> getOrganizationDetail(@PathVariable Long id) {
        com.eden.scholarship.modules.organization.entity.Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found with ID: " + id));

        Map<String, Object> detail = new HashMap<>();
        detail.put("id", org.getId());
        detail.put("organizationName", org.getOrganizationName());
        detail.put("registrationNumber", org.getRegistrationNumber());
        detail.put("contactEmail", org.getOfficialEmail());
        detail.put("contactPhone", org.getOfficialPhone() != null ? org.getOfficialPhone() : org.getPhone());
        detail.put("verificationStatus", status(org));
        detail.put("createdDate", org.getCreatedAt() != null ? org.getCreatedAt().format(DATE_FORMATTER) : "N/A");
        detail.put("address", org.getOfficeAddress());
        detail.put("officialWebsite", org.getWebsite());
        detail.put("taxIdNumber", org.getPanNumber() != null ? org.getPanNumber() : org.getTaxIdentifier());
        detail.put("rejectionReason", org.getRejectionReason());

        return ResponseEntity.ok(detail);
    }

    private String status(com.eden.scholarship.modules.organization.entity.Organization o) {
        return o.getVerificationStatus() != null ? o.getVerificationStatus() : "PENDING";
    }

    private long toLong(Object value) {
        if (value instanceof Number) return ((Number) value).longValue();
        try {
            return value != null ? Long.parseLong(value.toString()) : 0L;
        } catch (NumberFormatException e) {
            return 0L;
        }
    }
}
