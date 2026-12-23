package com.eden.scholarship.modules.audit.controller;

import com.eden.scholarship.modules.audit.dto.AuditGovernanceStatsDTO;
import com.eden.scholarship.modules.audit.dto.AuditLogDTO;
import com.eden.scholarship.modules.audit.service.AuditLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AuditAdminController {

    @Autowired
    private AuditLogService auditLogService;

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLogDTO>> getAuditLogs() {
        return ResponseEntity.ok(auditLogService.getAllAuditLogs());
    }

    @GetMapping("/audit/stats")
    public ResponseEntity<AuditGovernanceStatsDTO> getAuditStats() {
        return ResponseEntity.ok(auditLogService.getStats());
    }

    @GetMapping("/audit/events")
    public ResponseEntity<List<AuditLogDTO>> getAuditEvents() {
        return ResponseEntity.ok(auditLogService.getAllAuditLogs());
    }

    @GetMapping("/audit/events/{id}")
    public ResponseEntity<AuditLogDTO> getAuditEventById(@PathVariable Long id) {
        return ResponseEntity.ok(auditLogService.getAuditLogById(id));
    }

    @GetMapping("/audit/security")
    public ResponseEntity<List<AuditLogDTO>> getSecurityEvents() {
        return ResponseEntity.ok(auditLogService.getSecurityEvents());
    }

    @GetMapping("/audit/compliance")
    public ResponseEntity<List<AuditLogDTO>> getComplianceEvents() {
        return ResponseEntity.ok(auditLogService.getComplianceEvents());
    }
}
