package com.eden.scholarship.modules.organization.service;

import com.eden.scholarship.client.ApplicationClient;
import com.eden.scholarship.client.VerificationClient;
import com.eden.scholarship.modules.organization.entity.Organization;
import com.eden.scholarship.modules.organization.repository.OrganizationMemberRepository;
import com.eden.scholarship.modules.organization.repository.OrganizationRepository;
import com.eden.scholarship.modules.scholarship.dto.ScholarshipDTO;
import com.eden.scholarship.modules.scholarship.repository.ScholarshipRepository;
import com.eden.scholarship.modules.transaction.entity.Transaction;
import com.eden.scholarship.modules.transaction.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Reporting module. All figures are computed live from databases via repositories
 * and inter-service clients — no stored report fixtures, no sample data.
 */
@Service
public class ReportsService {

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private OrganizationMemberRepository organizationMemberRepository;

    @Autowired
    private ScholarshipRepository scholarshipRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private ApplicationClient applicationClient;

    @Autowired
    private VerificationClient verificationClient;

    // ---------------------------------------------------------------- owner

    /** Comprehensive report for one organization. */
    @Transactional(readOnly = true)
    public Map<String, Object> getOrganizationReport(Long organizationId) {
        Organization org = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new com.eden.scholarship.exception.ResourceNotFoundException(
                        "Organization not found with ID: " + organizationId));

        List<ScholarshipDTO> scholarships = scholarshipRepository.findByOrganizationId(organizationId).stream()
                .map(this::toScholarshipSummary)
                .collect(Collectors.toList());

        List<Map<String, Object>> applications = applicationClient.getApplicationsByOrganization(organizationId);
        Map<String, Object> appStats = applicationClient.getOrgStats(organizationId);
        Map<String, Object> verCounts = verificationClient.getOrgCounts(organizationId);
        List<Transaction> transactions = transactionRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId);

        BigDecimal disbursed = transactions.stream()
                .filter(t -> t.getStatus() != null && "COMPLETED".equalsIgnoreCase(t.getStatus().name()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long approved = applications.stream()
                .filter(a -> "APPROVED".equalsIgnoreCase(str(a.get("status"))) || "DISBURSED".equalsIgnoreCase(str(a.get("status"))))
                .count();
        long rejected = applications.stream()
                .filter(a -> "REJECTED".equalsIgnoreCase(str(a.get("status"))))
                .count();
        long total = applications.size();

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportType", "ORGANIZATION");
        report.put("organizationId", organizationId);
        report.put("organizationName", org.getOrganizationName());
        report.put("verificationStatus", org.getVerificationStatus());
        report.put("totalScholarships", scholarships.size());
        report.put("activeScholarships", scholarships.stream()
                .filter(s -> "PUBLISHED".equalsIgnoreCase(String.valueOf(s.getStatus()))).count());
        report.put("totalMembers", organizationMemberRepository.countByOrganizationId(organizationId));
        report.put("totalApplications", total);
        report.put("approvedApplications", approved);
        report.put("rejectedApplications", rejected);
        report.put("approvalRate", total > 0 ? Math.round(approved * 1000.0 / total) / 10.0 : 0.0);
        report.put("verification", verCounts);
        report.put("applicationStats", appStats);
        report.put("disbursementSummary", Map.of(
                "totalTransactions", transactions.size(),
                "completed", transactions.stream().filter(t -> "COMPLETED".equalsIgnoreCase(String.valueOf(t.getStatus()))).count(),
                "totalDisbursedAmount", disbursed));
        report.put("fundingByScholarship", fundingByScholarship(scholarships, applications));
        return report;
    }

    /** Funding breakdown per scholarship for one organization. */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getFundingReport(Long organizationId) {
        List<ScholarshipDTO> scholarships = scholarshipRepository.findByOrganizationId(organizationId).stream()
                .map(this::toScholarshipSummary)
                .collect(Collectors.toList());
        List<Map<String, Object>> applications = applicationClient.getApplicationsByOrganization(organizationId);
        return fundingByScholarship(scholarships, applications);
    }

    // ---------------------------------------------------------------- admin

    /** Platform-wide report across all organizations (SUPER_ADMIN / ORGANIZATION_ADMIN). */
    @Transactional(readOnly = true)
    public Map<String, Object> getPlatformReport() {
        List<Organization> orgs = organizationRepository.findAll();

        List<Map<String, Object>> orgSummaries = new ArrayList<>();
        long totalScholarships = 0;
        long totalApplications = 0;
        BigDecimal totalDisbursed = BigDecimal.ZERO;

        for (Organization org : orgs) {
            List<ScholarshipDTO> scholarships = scholarshipRepository.findByOrganizationId(org.getId()).stream()
                    .map(this::toScholarshipSummary)
                    .collect(Collectors.toList());
            List<Map<String, Object>> applications = applicationClient.getApplicationsByOrganization(org.getId());
            List<Transaction> transactions = transactionRepository.findByOrganizationIdOrderByCreatedAtDesc(org.getId());

            long orgApps = applications.size();
            BigDecimal disbursed = transactions.stream()
                    .filter(t -> t.getStatus() != null && "COMPLETED".equalsIgnoreCase(t.getStatus().name()))
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            totalScholarships += scholarships.size();
            totalApplications += orgApps;
            totalDisbursed = totalDisbursed.add(disbursed);

            Map<String, Object> summary = new LinkedHashMap<>();
            summary.put("organizationId", org.getId());
            summary.put("organizationName", org.getOrganizationName());
            summary.put("verificationStatus", org.getVerificationStatus());
            summary.put("scholarshipCount", scholarships.size());
            summary.put("applicationCount", orgApps);
            summary.put("disbursedAmount", disbursed);
            orgSummaries.add(summary);
        }

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("reportType", "PLATFORM");
        report.put("totalOrganizations", orgs.size());
        report.put("approvedOrganizations", orgs.stream()
                .filter(o -> "APPROVED".equalsIgnoreCase(o.getVerificationStatus())).count());
        report.put("pendingOrganizations", orgs.stream()
                .filter(o -> "PENDING".equalsIgnoreCase(o.getVerificationStatus())).count());
        report.put("totalScholarships", totalScholarships);
        report.put("totalApplications", totalApplications);
        report.put("totalDisbursedAmount", totalDisbursed);
        report.put("organizations", orgSummaries);
        report.put("applicationStatusCounts", applicationClient.getAllStatusCounts());
        return report;
    }

    // -------------------------------------------------------------- helpers

    private List<Map<String, Object>> fundingByScholarship(List<ScholarshipDTO> scholarships,
                                                           List<Map<String, Object>> applications) {
        List<Map<String, Object>> funding = new ArrayList<>();
        for (ScholarshipDTO s : scholarships) {
            List<Map<String, Object>> forScholarship = applications.stream()
                    .filter(a -> String.valueOf(a.get("scholarshipId")).equals(String.valueOf(s.getId())))
                    .collect(Collectors.toList());
            long approvedCount = forScholarship.stream()
                    .filter(a -> "APPROVED".equalsIgnoreCase(str(a.get("status"))) || "DISBURSED".equalsIgnoreCase(str(a.get("status"))))
                    .count();

            BigDecimal award = s.getAwardAmount() instanceof BigDecimal ? (BigDecimal) s.getAwardAmount() : null;

            Map<String, Object> f = new LinkedHashMap<>();
            f.put("scholarshipId", s.getId());
            f.put("title", s.getTitle());
            f.put("awardAmount", award);
            f.put("applicationCount", forScholarship.size());
            f.put("approvedCount", approvedCount);
            f.put("committedAmount", award != null ? award.multiply(BigDecimal.valueOf(approvedCount)) : null);
            f.put("status", String.valueOf(s.getStatus()));
            funding.add(f);
        }
        return funding;
    }

    /** Minimal ScholarshipDTO projection from the entity (avoids lazy-loading issues). */
    private ScholarshipDTO toScholarshipSummary(com.eden.scholarship.modules.scholarship.entity.Scholarship s) {
        return ScholarshipDTO.builder()
                .id(s.getId())
                .title(s.getTitle())
                .awardAmount(s.getAwardAmount())
                .status(s.getStatus() != null ? s.getStatus().name() : null)
                .organizationId(s.getOrganization() != null ? s.getOrganization().getId() : null)
                .build();
    }

    private String str(Object o) {
        return o != null ? o.toString() : null;
    }
}
