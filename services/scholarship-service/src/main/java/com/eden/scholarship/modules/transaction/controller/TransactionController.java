package com.eden.scholarship.modules.transaction.controller;

import com.eden.scholarship.modules.organization.repository.OrganizationMemberRepository;
import com.eden.scholarship.modules.transaction.entity.Transaction;
import com.eden.scholarship.modules.transaction.entity.TransactionAudit;
import com.eden.scholarship.modules.transaction.entity.TransactionBatch;
import com.eden.scholarship.modules.transaction.service.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

/**
 * Transaction Manager portal API. Write operations are restricted to TRANSACTION_MANAGER;
 * Organization Owners get read-only oversight of their own organization.
 */
@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
public class TransactionController {

    @Autowired
    private TransactionService transactionService;

    @Autowired
    private OrganizationMemberRepository organizationMemberRepository;

    private String role() {
        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        return auth != null && !auth.getAuthorities().isEmpty()
                ? auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "")
                : null;
    }

    private Long organizationId() {
        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof String email) {
            return organizationMemberRepository.findByEmail(email)
                    .map(m -> m.getOrganization() != null ? m.getOrganization().getId() : null)
                    .orElse(null);
        }
        return null;
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('TRANSACTION_MANAGER','ORGANIZATION_OWNER','SUPER_ADMIN','ORGANIZATION_ADMIN')")
    public ResponseEntity<Map<String, Object>> getStats(Principal principal) {
        return ResponseEntity.ok(transactionService.getStats(principal.getName(), role(), organizationId()));
    }

    @GetMapping("/queue")
    @PreAuthorize("hasAnyRole('TRANSACTION_MANAGER','ORGANIZATION_OWNER','SUPER_ADMIN','ORGANIZATION_ADMIN')")
    public ResponseEntity<List<Transaction>> getQueue() {
        return ResponseEntity.ok(transactionService.getQueue(role(), organizationId()));
    }

    @GetMapping("/transactions")
    @PreAuthorize("hasAnyRole('TRANSACTION_MANAGER','ORGANIZATION_OWNER','SUPER_ADMIN','ORGANIZATION_ADMIN')")
    public ResponseEntity<List<Transaction>> getTransactions(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(transactionService.getTransactions(role(), organizationId(), status));
    }

    @GetMapping("/batches")
    @PreAuthorize("hasAnyRole('TRANSACTION_MANAGER','ORGANIZATION_OWNER','SUPER_ADMIN','ORGANIZATION_ADMIN')")
    public ResponseEntity<List<TransactionBatch>> getBatches() {
        return ResponseEntity.ok(transactionService.getBatches(role(), organizationId()));
    }

    @PostMapping("/disburse")
    @PreAuthorize("hasRole('TRANSACTION_MANAGER')")
    public ResponseEntity<Transaction> disburse(@RequestBody Map<String, Object> body, Principal principal) {
        Long transactionId = Long.valueOf(body.get("transactionId").toString());
        return ResponseEntity.ok(transactionService.disburse(transactionId, principal.getName(), role(), organizationId()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('TRANSACTION_MANAGER')")
    public ResponseEntity<Transaction> updateStatus(@PathVariable Long id, @RequestBody Map<String, Object> body, Principal principal) {
        String newStatus = (String) body.get("status");
        String reason = body.get("reason") != null ? body.get("reason").toString() : null;
        return ResponseEntity.ok(transactionService.updateStatus(id, newStatus, reason, principal.getName(), role(), organizationId()));
    }

    @PostMapping("/batches")
    @PreAuthorize("hasRole('TRANSACTION_MANAGER')")
    public ResponseEntity<TransactionBatch> createBatch(@RequestBody Map<String, Object> body, Principal principal) {
        @SuppressWarnings("unchecked")
        List<Number> ids = (List<Number>) body.get("transactionIds");
        List<Long> transactionIds = ids == null ? List.of() : ids.stream().map(Number::longValue).toList();
        String name = body.get("name") != null ? body.get("name").toString() : null;
        return ResponseEntity.ok(transactionService.createBatch(name, transactionIds, principal.getName(), role(), organizationId()));
    }

    @PostMapping("/batches/{id}/execute")
    @PreAuthorize("hasRole('TRANSACTION_MANAGER')")
    public ResponseEntity<TransactionBatch> executeBatch(@PathVariable Long id, Principal principal) {
        return ResponseEntity.ok(transactionService.executeBatch(id, principal.getName(), role(), organizationId()));
    }

    @GetMapping("/audit")
    @PreAuthorize("hasAnyRole('TRANSACTION_MANAGER','ORGANIZATION_OWNER','SUPER_ADMIN','ORGANIZATION_ADMIN')")
    public ResponseEntity<List<TransactionAudit>> getAudit(
            @RequestParam(required = false) Long transactionId,
            @RequestParam(required = false) Long batchId) {
        return ResponseEntity.ok(transactionService.getAuditTrail(role(), organizationId(), transactionId, batchId));
    }
}
