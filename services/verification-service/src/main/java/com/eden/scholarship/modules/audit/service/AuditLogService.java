package com.eden.scholarship.modules.audit.service;

import com.eden.scholarship.exception.ResourceNotFoundException;
import com.eden.scholarship.modules.audit.dto.AuditGovernanceStatsDTO;
import com.eden.scholarship.modules.audit.dto.AuditLogDTO;
import com.eden.scholarship.modules.audit.entity.AuditLog;
import com.eden.scholarship.modules.audit.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Audit log service. Every event comes from the persistent audit_logs table —
 * empty results are returned as empty lists, never as sample fixtures.
 */
@Service
public class AuditLogService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm:ss");

    @Transactional
    public void logAction(String actorEmail, String action, String entityType, String entityId, String previousStatus, String newStatus, String reason) {
        AuditLog log = AuditLog.builder()
                .actorEmail(actorEmail != null ? actorEmail : "SYSTEM")
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .previousStatus(previousStatus)
                .newStatus(newStatus)
                .reason(reason)
                .timestamp(LocalDateTime.now())
                .build();
        auditLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<AuditLogDTO> getAllAuditLogs() {
        return auditLogRepository.findAllByOrderByIdDesc().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AuditLogDTO getAuditLogById(Long id) {
        return auditLogRepository.findById(id)
                .map(this::mapToDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Audit log not found with ID: " + id));
    }

    @Transactional(readOnly = true)
    public AuditGovernanceStatsDTO getStats() {
        long total = auditLogRepository.count();
        List<AuditLog> all = auditLogRepository.findAllByOrderByIdDesc();
        long logins = all.stream().filter(l -> l.getAction() != null && l.getAction().toUpperCase().contains("LOGIN")).count();
        long governance = all.stream().filter(l -> l.getAction() != null && (l.getAction().toUpperCase().contains("STATUS") || l.getAction().toUpperCase().contains("APPROVE"))).count();
        long security = all.stream().filter(l -> l.getAction() != null && l.getAction().toUpperCase().contains("SECURITY")).count();
        long failedLogins = all.stream().filter(l -> l.getAction() != null && l.getAction().toUpperCase().contains("FAILED")).count();
        long critical = all.stream().filter(l -> l.getAction() != null && l.getAction().toUpperCase().contains("CRITICAL")).count();

        long activeAdministrators = all.stream()
                .filter(l -> l.getActorEmail() != null)
                .map(AuditLog::getActorEmail)
                .distinct()
                .count();

        return AuditGovernanceStatsDTO.builder()
                .totalEvents(total)
                .loginEvents(logins)
                .governanceActions(governance)
                .securityAlerts(security)
                .failedLogins(failedLogins)
                .criticalEvents(critical)
                .complianceViolations(0L)
                .activeAdministrators(activeAdministrators)
                .build();
    }

    @Transactional(readOnly = true)
    public List<AuditLogDTO> getSecurityEvents() {
        return getAllAuditLogs().stream()
                .filter(l -> l.getAction() != null && (l.getAction().toUpperCase().contains("SECURITY") || l.getAction().toUpperCase().contains("LOGIN") || l.getAction().toUpperCase().contains("AUTH")))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AuditLogDTO> getComplianceEvents() {
        return getAllAuditLogs().stream()
                .filter(l -> l.getAction() != null && (l.getAction().toUpperCase().contains("VERIF") || l.getAction().toUpperCase().contains("APPROVE") || l.getAction().toUpperCase().contains("REJECT") || l.getAction().toUpperCase().contains("DISBURSE")))
                .collect(Collectors.toList());
    }

    private AuditLogDTO mapToDTO(AuditLog log) {
        return AuditLogDTO.builder()
                .id(log.getId())
                .actorEmail(log.getActorEmail())
                .action(log.getAction())
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .previousStatus(log.getPreviousStatus())
                .newStatus(log.getNewStatus())
                .reason(log.getReason())
                .timestampFormatted(log.getTimestamp() != null ? log.getTimestamp().format(DATE_FORMATTER) : "N/A")
                .build();
    }
}
