package com.eden.scholarship.modules.organization.controller;

import com.eden.scholarship.client.ApplicationClient;
import com.eden.scholarship.client.NotificationClient;
import com.eden.scholarship.client.VerificationClient;
import com.eden.scholarship.modules.organization.dto.OrganizationDetailDTO;
import com.eden.scholarship.modules.organization.dto.OrganizationDashboardStatsDTO;
import com.eden.scholarship.modules.organization.dto.OrganizationInvitationDTO;
import com.eden.scholarship.modules.organization.dto.OrganizationMemberDTO;
import com.eden.scholarship.modules.organization.dto.OrganizationTeamCountsDTO;
import com.eden.scholarship.modules.organization.dto.InviteMemberRequestDTO;
import com.eden.scholarship.modules.organization.entity.Organization;
import com.eden.scholarship.modules.organization.entity.OrganizationMember;
import com.eden.scholarship.modules.organization.service.OrganizationMemberService;
import com.eden.scholarship.modules.organization.service.OrganizationService;
import com.eden.scholarship.modules.organization.repository.OrganizationInvitationRepository;
import com.eden.scholarship.modules.scholarship.dto.ScholarshipDTO;
import com.eden.scholarship.modules.scholarship.service.ScholarshipService;
import com.eden.scholarship.modules.transaction.entity.Transaction;
import com.eden.scholarship.modules.transaction.entity.TransactionAudit;
import com.eden.scholarship.modules.transaction.service.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Owner portal API — backs the canonical /owner/* frontend routes.
 * Every figure is computed from live databases across the microservices;
 * there are no hardcoded samples or fallback fixtures in this controller.
 *
 * Data ownership:
 *  - organization / members / scholarships: this service (scholarship-service)
 *  - applications: application-service via ApplicationClient
 *  - verification cases & audits: verification-service via VerificationClient
 *  - transactions & batches: this service (transaction module)
 *  - notifications: notification-service via NotificationClient
 */
@RestController
@RequestMapping("/api/owner")
@CrossOrigin(origins = "*")
@PreAuthorize("hasAnyRole('ORGANIZATION_OWNER','VERIFIER','TRANSACTION_MANAGER','SUPER_ADMIN')")
public class OwnerPortalController {

    @Autowired
    private OrganizationService organizationService;

    @Autowired
    private OrganizationMemberService organizationMemberService;

    @Autowired
    private OrganizationInvitationRepository organizationInvitationRepository;

    @Autowired
    private ScholarshipService scholarshipService;

    @Autowired
    private TransactionService transactionService;

    @Autowired
    private ApplicationClient applicationClient;

    @Autowired
    private VerificationClient verificationClient;

    @Autowired
    private NotificationClient notificationClient;

    // ------------------------------------------------------------- helpers

    private Organization orgOf(String email) {
        return organizationService.getOrganizationByUserEmail(email);
    }

    private Map<String, Object> orgProfileMap(Organization o) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", o.getId());
        m.put("organizationName", o.getOrganizationName());
        m.put("name", o.getOrganizationName());
        m.put("registrationNumber", o.getRegistrationNumber());
        m.put("email", o.getEmail());
        m.put("officialEmail", o.getOfficialEmail());
        m.put("phone", o.getPhone());
        m.put("location", o.getOfficeAddress());
        m.put("organizationType", o.getOrganizationType());
        m.put("category", o.getOrganizationType());
        m.put("website", o.getWebsite());
        m.put("verificationStatus", o.getVerificationStatus() != null ? o.getVerificationStatus() : "PENDING");
        m.put("verified", "APPROVED".equalsIgnoreCase(o.getVerificationStatus()));
        m.put("profilePhoto", o.getProfilePhoto());
        return m;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Long> statusCountsOf(Long organizationId) {
        Map<String, Object> raw = applicationClient.getOrgStatusCounts(organizationId);
        Map<String, Long> counts = new HashMap<>();
        for (Map.Entry<String, Object> e : raw.entrySet()) {
            if (e.getValue() instanceof Number n) counts.put(e.getKey(), n.longValue());
        }
        return counts;
    }

    // ------------------------------------------------------------- routes

    /** GET /api/owner/dashboard — live KPI aggregation across services. */
    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard(Principal principal) {
        String email = principal.getName();
        Organization org = orgOf(email);
        Long orgId = org.getId();

        Map<String, Long> appCounts = statusCountsOf(orgId);
        Map<String, Object> verCounts = verificationClient.getOrgCounts(orgId);
        Map<String, Object> txnStats = transactionService.getStats(email, currentRole(), orgId);

        long totalApplications = appCounts.values().stream().mapToLong(Long::longValue).sum();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("organization", orgProfileMap(org));
        response.put("ownerEmail", email);
        response.put("scholarships", Map.of(
                "total", scholarshipService.getScholarshipsForOrganization(email).size(),
                "active", scholarshipService.getScholarshipsForOrganization(email).stream()
                        .filter(s -> "PUBLISHED".equalsIgnoreCase(String.valueOf(s.getStatus()))).count()));
        response.put("applications", Map.of(
                "total", totalApplications,
                "submitted", appCounts.getOrDefault("SUBMITTED", 0L),
                "underReview", appCounts.getOrDefault("UNDER_REVIEW", 0L),
                "shortlisted", appCounts.getOrDefault("SHORTLISTED", 0L),
                "approved", appCounts.getOrDefault("APPROVED", 0L),
                "rejected", appCounts.getOrDefault("REJECTED", 0L),
                "disbursed", appCounts.getOrDefault("DISBURSED", 0L)));
        response.put("verification", verCounts);
        response.put("disbursement", txnStats);
        response.put("recentActivities", activityInternal(email, 10));
        return ResponseEntity.ok(response);
    }

    /** GET /api/owner/organization — profile of the caller's own organization. */
    @GetMapping("/organization")
    public ResponseEntity<Map<String, Object>> organization(Principal principal) {
        OrganizationDetailDTO detail = organizationService.getOrganizationDetailByEmail(principal.getName());
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("profile", detail);
        m.put("id", detail.getId());
        m.put("organizationName", detail.getOrganizationName());
        m.put("verificationStatus", detail.getVerificationStatus());
        return ResponseEntity.ok(m);
    }

    /** GET /api/owner/members — the caller's organization team. */
    @GetMapping("/members")
    public ResponseEntity<List<OrganizationMemberDTO>> members(Principal principal) {
        return ResponseEntity.ok(organizationMemberService.getMembers(principal.getName()));
    }

    @PatchMapping("/members/{memberId}/deactivate")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<OrganizationMemberDTO> deactivateMember(@PathVariable Long memberId, Principal principal) {
        return ResponseEntity.ok(organizationMemberService.deactivateMember(memberId, principal.getName()));
    }

    /** GET /api/owner/members/counts — team composition counts. */
    @GetMapping("/members/counts")
    public ResponseEntity<OrganizationTeamCountsDTO> memberCounts(Principal principal) {
        return ResponseEntity.ok(organizationMemberService.getMemberCounts(principal.getName()));
    }

    /** GET /api/owner/scholarships — org-owned scholarships. */
    @GetMapping("/scholarships")
    public ResponseEntity<List<ScholarshipDTO>> scholarships(Principal principal) {
        return ResponseEntity.ok(scholarshipService.getScholarshipsForOrganization(principal.getName()));
    }

    /** GET /api/owner/applications — org-scoped applications via application-service. */
    @GetMapping("/applications")
    public ResponseEntity<List<Map<String, Object>>> applications(Principal principal) {
        Long orgId = orgOf(principal.getName()).getId();
        return ResponseEntity.ok(applicationClient.getApplicationsByOrganization(orgId));
    }

    /** GET /api/owner/verification-oversight — verification queue + counts for the org. */
    @GetMapping("/verification-oversight")
    public ResponseEntity<Map<String, Object>> verificationOversight(Principal principal) {
        Long orgId = orgOf(principal.getName()).getId();
        Map<String, Object> counts = verificationClient.getOrgCounts(orgId);
        List<Map<String, Object>> cases = verificationClient.getOrgCases(orgId);

        Map<String, Object> oversight = new LinkedHashMap<>();
        oversight.putAll(counts);
        oversight.put("queue", cases.stream()
                .filter(c -> "PENDING_REVIEW".equalsIgnoreCase(String.valueOf(c.get("status"))))
                .collect(Collectors.toList()));
        oversight.put("cases", cases);
        return ResponseEntity.ok(oversight);
    }

    /** GET /api/owner/transaction-oversight — org-scoped transactions and batches. */
    @GetMapping("/transaction-oversight")
    public ResponseEntity<Map<String, Object>> transactionOversight(Principal principal) {
        String email = principal.getName();
        Long orgId = orgOf(email).getId();
        Map<String, Object> stats = transactionService.getStats(email, currentRole(), orgId);
        List<Transaction> transactions = transactionService.getTransactions(currentRole(), orgId, null);

        BigDecimal disbursed = transactions.stream()
                .filter(t -> "COMPLETED".equalsIgnoreCase(String.valueOf(t.getStatus())))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> oversight = new LinkedHashMap<>();
        oversight.putAll(stats);
        oversight.put("totalDisbursedAmount", disbursed);
        oversight.put("transactions", transactions);
        oversight.put("batches", transactionService.getBatches(currentRole(), orgId));
        oversight.put("auditTrail", transactionService.getAuditTrail(currentRole(), orgId, null, null));
        return ResponseEntity.ok(oversight);
    }

    /** GET /api/owner/reports — computed reports, no stored fixtures. */
    @GetMapping("/reports")
    public ResponseEntity<Map<String, Object>> reports(Principal principal) {
        String email = principal.getName();
        Organization org = orgOf(email);
        Long orgId = org.getId();

        List<ScholarshipDTO> scholarships = scholarshipService.getScholarshipsForOrganization(email);
        List<Map<String, Object>> applications = applicationClient.getApplicationsByOrganization(orgId);
        Map<String, Long> appCounts = statusCountsOf(orgId);
        Map<String, Object> verCounts = verificationClient.getOrgCounts(orgId);
        Map<String, Object> txnStats = transactionService.getStats(email, currentRole(), orgId);
        List<Transaction> transactions = transactionService.getTransactions(currentRole(), orgId, null);

        long totalApplications = applications.size();
        long approved = appCounts.getOrDefault("APPROVED", 0L) + appCounts.getOrDefault("DISBURSED", 0L);
        long rejected = appCounts.getOrDefault("REJECTED", 0L);
        BigDecimal disbursed = transactions.stream()
                .filter(t -> "COMPLETED".equalsIgnoreCase(String.valueOf(t.getStatus())))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Funding per scholarship computed from live application + award data
        List<Map<String, Object>> funding = new ArrayList<>();
        for (ScholarshipDTO s : scholarships) {
            long count = applications.stream()
                    .filter(a -> String.valueOf(a.get("scholarshipId")).equals(String.valueOf(s.getId())))
                    .count();
            Map<String, Object> f = new LinkedHashMap<>();
            f.put("scholarshipId", s.getId());
            f.put("title", s.getTitle());
            f.put("awardAmount", s.getAwardAmount());
            f.put("applicationCount", count);
            f.put("status", String.valueOf(s.getStatus()));
            funding.add(f);
        }

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("organizationId", orgId);
        report.put("organizationName", org.getOrganizationName());
        report.put("totalScholarships", scholarships.size());
        report.put("activeScholarships", scholarships.stream()
                .filter(s -> "PUBLISHED".equalsIgnoreCase(String.valueOf(s.getStatus()))).count());
        report.put("totalApplications", totalApplications);
        report.put("approvedApplications", approved);
        report.put("rejectedApplications", rejected);
        report.put("approvalRate", totalApplications > 0 ? Math.round(approved * 1000.0 / totalApplications) / 10.0 : 0.0);
        report.put("verification", verCounts);
        report.put("disbursement", txnStats);
        report.put("totalDisbursedAmount", disbursed);
        report.put("fundingByScholarship", funding);
        return ResponseEntity.ok(report);
    }

    /** GET /api/owner/activity — verification audits + transaction audits for the org. */
    @GetMapping("/activity")
    public ResponseEntity<List<Map<String, Object>>> activity(Principal principal) {
        return ResponseEntity.ok(activityInternal(principal.getName(), 50));
    }

    private List<Map<String, Object>> activityInternal(String email, int limit) {
        Long orgId = orgOf(email).getId();
        List<Map<String, Object>> events = new ArrayList<>();
        for (Map<String, Object> a : verificationClient.getOrgAudits(orgId)) {
            Map<String, Object> e = new LinkedHashMap<>();
            e.put("id", "VA-" + a.get("id"));
            e.put("source", "VERIFICATION");
            e.put("action", a.get("verificationStatus"));
            e.put("description", a.get("verificationNotes"));
            e.put("actorEmail", a.get("studentEmail"));
            e.put("timestamp", a.get("createdAt"));
            events.add(e);
        }
        for (TransactionAudit ta : transactionService.getAuditTrail(currentRole(), orgId, null, null)) {
            Map<String, Object> e = new LinkedHashMap<>();
            e.put("id", "TX-" + ta.getId());
            e.put("source", "TRANSACTION");
            e.put("action", ta.getAction());
            e.put("description", ta.getDetails());
            e.put("actorEmail", ta.getActorEmail());
            e.put("timestamp", ta.getCreatedAt());
            events.add(e);
        }
        events.sort((x, y) -> String.valueOf(y.get("timestamp")).compareTo(String.valueOf(x.get("timestamp"))));
        return events.size() > limit ? events.subList(0, limit) : events;
    }

    /** GET /api/owner/notifications — user notifications (persistent, via notification-service). */
    @GetMapping("/notifications")
    public ResponseEntity<List<Map<String, Object>>> notifications(
            Principal principal,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(required = false) String category,
            @RequestParam(required = false, defaultValue = "false") boolean unreadOnly) {
        return ResponseEntity.ok(notificationClient.getUserNotifications(authHeader, category, unreadOnly));
    }

    @PatchMapping("/notifications/{id}/read")
    public ResponseEntity<Map<String, Object>> markNotificationRead(@PathVariable Long id,
                                                                    @RequestHeader(value = "Authorization", required = false) String authHeader) {
        return ResponseEntity.ok(notificationClient.markRead(id, authHeader));
    }

    @PostMapping("/notifications/read-all")
    public ResponseEntity<Map<String, Object>> markAllNotificationsRead(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        return ResponseEntity.ok(notificationClient.markAllRead(authHeader));
    }

    // ------------------------------------------------- member invitations

    /** GET /api/owner/invitations — pending invitations for the org. */
    @GetMapping("/invitations")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<List<OrganizationInvitationDTO>> invitations(Principal principal) {
        Long orgId = orgOf(principal.getName()).getId();
        return ResponseEntity.ok(organizationInvitationRepository.findByOrganizationIdOrderByCreatedAtDesc(orgId)
                .stream()
                .map(inv -> OrganizationInvitationDTO.builder()
                        .id(inv.getId())
                        .organizationId(orgId)
                        .organizationName(inv.getOrganization() != null ? inv.getOrganization().getOrganizationName() : null)
                        .invitedEmail(inv.getInvitedEmail())
                        .role(inv.getRole())
                        .status(inv.getStatus())
                        .expiresAtFormatted(inv.getExpiresAt() != null ? inv.getExpiresAt().toString() : null)
                        .build())
                .collect(Collectors.toList()));
    }

    /** POST /api/owner/invitations — invite a member into the caller's organization. */
    @PostMapping("/invitations")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<OrganizationInvitationDTO> inviteMember(@RequestBody InviteMemberRequestDTO dto, Principal principal) {
        return ResponseEntity.ok(organizationMemberService.inviteMember(principal.getName(), dto));
    }

    @PostMapping("/invitations/{id}/resend")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<OrganizationInvitationDTO> resendInvitation(@PathVariable Long id, Principal principal) {
        return ResponseEntity.ok(organizationMemberService.resendInvitation(id, principal.getName()));
    }

    @DeleteMapping("/invitations/{id}")
    @PreAuthorize("hasRole('ORGANIZATION_OWNER')")
    public ResponseEntity<Map<String, String>> cancelInvitation(@PathVariable Long id, Principal principal) {
        organizationMemberService.cancelInvitation(id, principal.getName());
        return ResponseEntity.ok(Map.of("message", "Invitation cancelled successfully."));
    }

    private String currentRole() {
        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        return auth != null && !auth.getAuthorities().isEmpty()
                ? auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "")
                : null;
    }
}
