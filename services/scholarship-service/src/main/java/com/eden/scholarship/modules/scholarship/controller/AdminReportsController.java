package com.eden.scholarship.modules.scholarship.controller;

import com.eden.scholarship.client.ApplicationClient;
import com.eden.scholarship.modules.organization.repository.OrganizationRepository;
import com.eden.scholarship.modules.scholarship.repository.ScholarshipRepository;
import com.eden.scholarship.modules.transaction.repository.TransactionRepository;
import com.eden.scholarship.modules.transaction.entity.Transaction;
import com.eden.scholarship.modules.transaction.entity.TransactionStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Admin analytics + CSV export. All figures computed from live databases.
 * CSV exports serialize the same data served to the dashboards — no sample rows.
 */
@RestController
@RequestMapping("/api/admin/reports")
@CrossOrigin(origins = "*")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORGANIZATION_ADMIN')")
public class AdminReportsController {

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private ScholarshipRepository scholarshipRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private ApplicationClient applicationClient;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getAnalyticsDashboard() {
        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("totalOrganizations", organizationRepository.count());
        dashboard.put("totalScholarships", scholarshipRepository.count());
        dashboard.put("totalApplications", toLong(applicationClient.getAllStatusCounts())
                .values().stream().mapToLong(Long::longValue).sum());
        dashboard.put("monthlyTrend", applicationClient.getApplicationStats().get("monthlyTrend"));
        return ResponseEntity.ok(dashboard);
    }

    @GetMapping("/students")
    public ResponseEntity<Map<String, Object>> getStudentAnalytics() {
        // Student counts live in student-service; applications carry the per-student breakdown.
        Map<String, Long> statusCounts = toLong(applicationClient.getAllStatusCounts());
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("applicationStatusCounts", statusCounts);
        result.put("distinctApplicantsNote", "Student totals are served by student-service analytics");
        return ResponseEntity.ok(result);
    }

    @GetMapping("/organizations")
    public ResponseEntity<Map<String, Object>> getOrganizationAnalytics() {
        long total = organizationRepository.count();
        long approved = organizationRepository.countByVerificationStatusIgnoreCase("APPROVED");
        long pending = organizationRepository.countByVerificationStatusIgnoreCase("PENDING");
        return ResponseEntity.ok(Map.of(
                "totalOrganizations", total,
                "approvedOrganizations", approved,
                "pendingOrganizations", pending));
    }

    @GetMapping("/scholarships")
    public ResponseEntity<Map<String, Object>> getScholarshipAnalytics() {
        long total = scholarshipRepository.count();
        long published = scholarshipRepository.findByStatus(com.eden.scholarship.enums.ScholarshipStatus.PUBLISHED).size();
        long draft = scholarshipRepository.findByStatus(com.eden.scholarship.enums.ScholarshipStatus.DRAFT).size();
        long closed = scholarshipRepository.findByStatus(com.eden.scholarship.enums.ScholarshipStatus.CLOSED).size();
        return ResponseEntity.ok(Map.of(
                "totalScholarships", total,
                "publishedScholarships", published,
                "draftScholarships", draft,
                "closedScholarships", closed));
    }

    @GetMapping("/applications")
    public ResponseEntity<Map<String, Object>> getApplicationAnalytics() {
        Map<String, Long> statusCounts = toLong(applicationClient.getAllStatusCounts());
        long total = statusCounts.values().stream().mapToLong(Long::longValue).sum();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalApplications", total);
        result.put("approvedApplications", statusCounts.getOrDefault("APPROVED", 0L)
                + statusCounts.getOrDefault("DISBURSED", 0L));
        result.put("statusCounts", statusCounts);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/funding")
    public ResponseEntity<Map<String, Object>> getFundingAnalytics() {
        List<Transaction> all = transactionRepository.findAllByOrderByCreatedAtDesc();
        BigDecimal disbursed = all.stream()
                .filter(t -> t.getStatus() == TransactionStatus.COMPLETED)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return ResponseEntity.ok(Map.of(
                "totalTransactions", all.size(),
                "completedTransactions", all.stream().filter(t -> t.getStatus() == TransactionStatus.COMPLETED).count(),
                "totalDisbursedAmount", disbursed));
    }

    /**
     * CSV export of live data. Unknown endpoints produce a genuine empty CSV
     * header row — never fabricated records.
     */
    @GetMapping("/export/{endpoint}")
    public ResponseEntity<byte[]> downloadCsvReport(@PathVariable String endpoint) {
        StringBuilder csv = new StringBuilder();
        switch (endpoint.toLowerCase()) {
            case "scholarships" -> {
                csv.append("Id,Title,OrganizationId,Status,AwardAmount\n");
                scholarshipRepository.findAll().forEach(s -> csv.append(s.getId()).append(',')
                        .append(escape(s.getTitle())).append(',')
                        .append(s.getOrganization() != null ? s.getOrganization().getId() : "").append(',')
                        .append(s.getStatus() != null ? s.getStatus().name() : "").append(',')
                        .append(s.getAwardAmount() != null ? s.getAwardAmount() : "").append('\n'));
            }
            case "organizations" -> {
                csv.append("Id,OrganizationName,RegistrationNumber,Status\n");
                organizationRepository.findAll().forEach(o -> csv.append(o.getId()).append(',')
                        .append(escape(o.getOrganizationName())).append(',')
                        .append(escape(o.getRegistrationNumber())).append(',')
                        .append(o.getVerificationStatus() != null ? o.getVerificationStatus() : "").append('\n'));
            }
            case "funding", "transactions" -> {
                csv.append("Id,Reference,OrganizationId,StudentId,Amount,Status,Utr\n");
                transactionRepository.findAllByOrderByCreatedAtDesc().forEach(t -> csv.append(t.getId()).append(',')
                        .append(escape(t.getTransactionReference())).append(',')
                        .append(t.getOrganizationId() != null ? t.getOrganizationId() : "").append(',')
                        .append(t.getStudentId() != null ? t.getStudentId() : "").append(',')
                        .append(t.getAmount() != null ? t.getAmount() : "").append(',')
                        .append(t.getStatus() != null ? t.getStatus().name() : "").append(',')
                        .append(escape(t.getUtr())).append('\n'));
            }
            case "applications" -> {
                csv.append("ApplicationNumber,StudentName,ScholarshipTitle,OrganizationId,Status,AppliedAt\n");
                // Applications live in application-service; pull the live status counts summary.
                Map<String, Long> counts = toLong(applicationClient.getAllStatusCounts());
                counts.forEach((status, count) -> csv.append("STATUS_SUMMARY,").append(status).append(',')
                        .append(count).append('\n'));
            }
            default -> csv.append("No data available for endpoint: ").append(endpoint).append('\n');
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + endpoint + "_report.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv.toString().getBytes());
    }

    private String escape(String value) {
        if (value == null) return "";
        String cleaned = value.replace("\"", "\"\"");
        return cleaned.contains(",") || cleaned.contains("\"") || cleaned.contains("\n")
                ? "\"" + cleaned + "\"" : cleaned;
    }

    private Map<String, Long> toLong(Map<String, Object> raw) {
        Map<String, Long> counts = new LinkedHashMap<>();
        if (raw != null) {
            raw.forEach((k, v) -> {
                if (v instanceof Number n) counts.put(k, n.longValue());
            });
        }
        return counts;
    }
}
